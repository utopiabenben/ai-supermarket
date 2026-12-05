import {
  apiBase,
  bffBase,
  tenantAppId,
  tenantSlug,
} from './config'
import type {
  PlatformEntitlement,
  PlatformEventType,
  PlatformLoginResult,
} from './types'

const STORAGE_KEY = 'aise.mp.platform.session'
const REQUEST_TIMEOUT_MS = 10000

export type PlatformSession = {
  accessToken: string
  refreshToken: string
  accountId: string
  displayName?: string
  tenantId?: string
  membershipId?: string
  roleCodes?: string[]
}

export function loadSession(): PlatformSession | null {
  try {
    const raw = uni.getStorageSync(STORAGE_KEY)
    if (!raw) return null
    return typeof raw === 'string'
      ? (JSON.parse(raw) as PlatformSession)
      : (raw as PlatformSession)
  } catch {
    return null
  }
}

export function saveSession(session: PlatformSession | null) {
  if (!session) {
    uni.removeStorageSync(STORAGE_KEY)
    return
  }
  uni.setStorageSync(STORAGE_KEY, JSON.stringify(session))
}

type RequestOpts = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  token?: string
  /** Override API base (e.g. BFF base). */
  base?: string
  /** Internal: skip the 401 refresh-retry to avoid loops. */
  skipAuthRetry?: boolean
}

/** Single low-level wrapper: every request gets a timeout and typed errors. */
function rawRequest<T>(path: string, opts: RequestOpts = {}): Promise<T> {
  const url = `${(opts.base || apiBase()).replace(/\/$/, '')}${path}`
  const header: Record<string, string> = {
    'content-type': 'application/json',
  }
  if (opts.token) header.authorization = `Bearer ${opts.token}`

  return new Promise((resolve, reject) => {
    uni.request({
      url,
      method: opts.method || 'GET',
      header,
      data: opts.body as UniApp.RequestOptions['data'],
      timeout: REQUEST_TIMEOUT_MS,
      success: (res) => {
        const status = res.statusCode || 0
        const body = res.data
        if (status < 200 || status >= 300) {
          const msg =
            typeof body === 'object' && body && 'message' in body
              ? JSON.stringify((body as { message: unknown }).message)
              : String(body)
          reject(new Error(`platform ${status}: ${msg}`))
          return
        }
        resolve(body as T)
      },
      fail: (err) => reject(new Error(err.errMsg || 'network error')),
    })
  })
}

let refreshPromise: Promise<string | null> | null = null

/** Refresh the access token once; clears the session if the refresh token is dead. */
export async function refreshAccessToken(): Promise<string | null> {
  const s = loadSession()
  if (!s?.refreshToken) return null
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await rawRequest<{ accessToken: string; refreshToken?: string }>(
          '/auth/refresh',
          {
            method: 'POST',
            body: { refreshToken: s.refreshToken },
            skipAuthRetry: true,
          },
        )
        const cur = loadSession()
        if (cur) {
          saveSession({
            ...cur,
            accessToken: res.accessToken,
            refreshToken: res.refreshToken || cur.refreshToken,
          })
        }
        return res.accessToken
      } catch {
        saveSession(null)
        return null
      } finally {
        refreshPromise = null
      }
    })()
  }
  return refreshPromise
}

/**
 * JWT may be valid but missing tenantId (e.g. after a bad refresh).
 * Re-bind to configured tenant via switch-tenant.
 */
export async function ensureTenantContext(): Promise<string | null> {
  const s = loadSession()
  if (!s?.accessToken) return null
  try {
    const res = await rawRequest<{
      accessToken: string
      refreshToken?: string
      membership: { id: string; tenantId: string; roleCodes?: string[] }
    }>('/auth/switch-tenant', {
      method: 'POST',
      token: s.accessToken,
      body: { tenantSlug: tenantSlug() },
      skipAuthRetry: true,
    })
    saveSession({
      ...s,
      accessToken: res.accessToken,
      refreshToken: res.refreshToken || s.refreshToken,
      tenantId: res.membership.tenantId,
      membershipId: res.membership.id,
      roleCodes: res.membership.roleCodes,
    })
    return res.accessToken
  } catch {
    return null
  }
}

/** Public request wrapper: retries once with a fresh token on 401. */
export async function request<T>(path: string, opts: RequestOpts = {}): Promise<T> {
  try {
    return await rawRequest<T>(path, opts)
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    const isAuthError = /platform 401(:|\s|$)/.test(msg) || msg === 'platform 401'
    if (!isAuthError || opts.skipAuthRetry || !opts.token) throw e

    // Missing tenant is not fixed by refresh (old refresh even stripped tenant).
    if (/tenant context required/i.test(msg)) {
      const bound = await ensureTenantContext()
      if (!bound) throw e
      return rawRequest<T>(path, { ...opts, token: bound, skipAuthRetry: true })
    }

    const newToken = await refreshAccessToken()
    if (!newToken) throw e
    return rawRequest<T>(path, { ...opts, token: newToken, skipAuthRetry: true })
  }
}

export async function loginWithPassword(input: {
  email?: string
  phone?: string
  password: string
}): Promise<PlatformLoginResult> {
  const result = await request<PlatformLoginResult>('/auth/login', {
    method: 'POST',
    body: {
      ...input,
      tenantSlug: tenantSlug(),
    },
  })
  saveSession({
    accessToken: result.accessToken,
    refreshToken: result.refreshToken,
    accountId: result.account.id,
    displayName: result.account.displayName ?? undefined,
    tenantId: result.membership?.tenantId,
    membershipId: result.membership?.id,
    roleCodes: result.membership?.roleCodes,
  })
  return result
}

/**
 * WeChat login placeholder:
 * 1) wx.login → js_code
 * 2) POST BFF /auth/wechat (to be implemented on platform) → JWT
 * Until backend exists, falls back to demo password login after capturing code.
 */
export async function loginWithWeChat(): Promise<{
  mode: 'wechat' | 'fallback-password'
  jsCode?: string
  result?: PlatformLoginResult
}> {
  const jsCode = await new Promise<string>((resolve) => {
    uni.login({
      provider: 'weixin',
      success: (res) => resolve(res.code || ''),
      fail: () => resolve(''),
    })
  })
  if (!jsCode) return { mode: 'fallback-password' }

  const endpoints = [
    bffBase() ? { base: bffBase(), path: '/auth/wechat' } : null,
    { base: apiBase(), path: '/auth/wechat' },
  ].filter(Boolean) as Array<{ base: string; path: string }>

  for (const ep of endpoints) {
    try {
      const exchanged = await request<PlatformLoginResult>(ep.path, {
        method: 'POST',
        base: ep.base,
        body: { code: jsCode, tenantSlug: tenantSlug() },
      })
      saveSession({
        accessToken: exchanged.accessToken,
        refreshToken: exchanged.refreshToken,
        accountId: exchanged.account.id,
        displayName: exchanged.account.displayName ?? undefined,
        tenantId: exchanged.membership?.tenantId,
        membershipId: exchanged.membership?.id,
        roleCodes: exchanged.membership?.roleCodes,
      })
      return { mode: 'wechat', jsCode, result: exchanged }
    } catch {
      // try next endpoint
    }
  }

  return { mode: 'fallback-password', jsCode }
}

export function logout() {
  const s = loadSession()
  if (s?.refreshToken) {
    void request('/auth/logout', {
      method: 'POST',
      body: { refreshToken: s.refreshToken },
    }).catch(() => undefined)
  }
  saveSession(null)
}

export async function fetchEntitlements(): Promise<PlatformEntitlement[]> {
  const s = loadSession()
  if (!s?.accessToken) return []
  return request<PlatformEntitlement[]>('/entitlements/me', {
    method: 'GET',
    token: s.accessToken,
  })
}

export async function postPlatformEvent(input: {
  eventType: PlatformEventType
  idempotencyKey: string
  payload: Record<string, unknown>
}) {
  const bff = bffBase()
  if (!bff) {
    throw new Error('VITE_PLATFORM_BFF_URL missing — events require BFF')
  }
  return request('/events', {
    method: 'POST',
    base: bff,
    body: {
      eventType: input.eventType,
      idempotencyKey: input.idempotencyKey,
      payload: {
        ...input.payload,
        tenantAppId:
          (input.payload.tenantAppId as string | undefined) ||
          tenantAppId() ||
          undefined,
        accountId:
          (input.payload.accountId as string | undefined) ||
          loadSession()?.accountId,
      },
    },
  })
}

export { apiBase, tenantSlug, tenantAppId }
