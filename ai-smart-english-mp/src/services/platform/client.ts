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

export type PlatformSession = {
  accessToken: string
  refreshToken: string
  accountId: string
  displayName?: string
  tenantId?: string
  membershipId?: string
  roleCodes?: string[]
  /** WeChat js_code exchange placeholder */
  wxOpenIdHint?: string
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
}

function request<T>(path: string, opts: RequestOpts = {}): Promise<T> {
  const url = `${apiBase()}${path}`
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
      success: (res) => resolve(res.code || `mock_${Date.now()}`),
      fail: () => resolve(`mock_js_code_${Date.now()}`),
    })
  })

  const endpoints = [
    bffBase() ? `${bffBase()}/auth/wechat` : '',
    `${apiBase()}/auth/wechat`,
  ].filter(Boolean)

  for (const url of endpoints) {
    try {
      const exchanged = await new Promise<PlatformLoginResult>((resolve, reject) => {
        uni.request({
          url,
          method: 'POST',
          header: { 'content-type': 'application/json' },
          data: { code: jsCode, tenantSlug: tenantSlug() },
          success: (res) => {
            if ((res.statusCode || 0) >= 200 && (res.statusCode || 0) < 300) {
              resolve(res.data as PlatformLoginResult)
            } else {
              reject(new Error(`wechat auth ${res.statusCode}`))
            }
          },
          fail: (e) => reject(new Error(e.errMsg || 'wechat auth fail')),
        })
      })
      saveSession({
        accessToken: exchanged.accessToken,
        refreshToken: exchanged.refreshToken,
        accountId: exchanged.account.id,
        displayName: exchanged.account.displayName ?? undefined,
        tenantId: exchanged.membership?.tenantId,
        membershipId: exchanged.membership?.id,
        roleCodes: exchanged.membership?.roleCodes,
        wxOpenIdHint: jsCode.slice(0, 8),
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
  return new Promise((resolve, reject) => {
    uni.request({
      url: `${bff}/events`,
      method: 'POST',
      header: { 'content-type': 'application/json' },
      data: {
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
      success: (res) => {
        if ((res.statusCode || 0) >= 200 && (res.statusCode || 0) < 300) {
          resolve(res.data)
        } else {
          reject(new Error(`event ${res.statusCode}`))
        }
      },
      fail: (e) => reject(new Error(e.errMsg || 'event fail')),
    })
  })
}

export { apiBase, tenantSlug, tenantAppId }
