import type {
  PlatformEntitlement,
  PlatformEventType,
  PlatformLoginResult,
} from './types'

const STORAGE_KEY = 'aise.platform.session'

export type PlatformSession = {
  accessToken: string
  refreshToken: string
  accountId: string
  displayName?: string
  tenantId?: string
  membershipId?: string
  roleCodes?: string[]
}

function apiBase() {
  return (
    import.meta.env.VITE_PLATFORM_API_URL?.replace(/\/$/, '') ||
    '/platform-api'
  )
}

function tenantSlug() {
  return import.meta.env.VITE_PLATFORM_TENANT_SLUG || 'demo-a'
}

function tenantId() {
  return import.meta.env.VITE_PLATFORM_TENANT_ID || ''
}

function tenantAppId() {
  return import.meta.env.VITE_PLATFORM_TENANT_APP_ID || ''
}

export function loadSession(): PlatformSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as PlatformSession) : null
  } catch {
    return null
  }
}

export function saveSession(session: PlatformSession | null) {
  if (!session) {
    localStorage.removeItem(STORAGE_KEY)
    return
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
}

async function request<T>(
  path: string,
  init: RequestInit & { token?: string } = {},
): Promise<T> {
  const headers = new Headers(init.headers)
  headers.set('content-type', 'application/json')
  if (init.token) headers.set('authorization', `Bearer ${init.token}`)

  const res = await fetch(`${apiBase()}${path}`, {
    ...init,
    headers,
  })
  const text = await res.text()
  let body: unknown = null
  try {
    body = text ? JSON.parse(text) : null
  } catch {
    body = text
  }
  if (!res.ok) {
    const msg =
      typeof body === 'object' && body && 'message' in body
        ? JSON.stringify((body as { message: unknown }).message)
        : res.statusText
    throw new Error(`platform ${res.status}: ${msg}`)
  }
  return body as T
}

export async function loginWithPassword(input: {
  email?: string
  phone?: string
  password: string
}): Promise<PlatformLoginResult> {
  const result = await request<PlatformLoginResult>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      ...input,
      tenantSlug: tenantSlug(),
    }),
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

export async function registerAccount(input: {
  email?: string
  phone?: string
  password: string
  displayName?: string
}) {
  return request<{
    accessToken: string
    refreshToken: string
    account: { id: string; displayName?: string }
  }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function logout() {
  const s = loadSession()
  if (s?.refreshToken) {
    void request('/auth/logout', {
      method: 'POST',
      body: JSON.stringify({ refreshToken: s.refreshToken }),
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

export async function fetchMyPoints() {
  const s = loadSession()
  if (!s?.accessToken) return null
  return request<{ balanceCache: number; ledgers: unknown[] }>('/points/me', {
    method: 'GET',
    token: s.accessToken,
  })
}

/** App → Platform events (local/dev may omit signature; production should use BFF). */
export async function postPlatformEvent(input: {
  eventType: PlatformEventType
  idempotencyKey: string
  payload: Record<string, unknown>
}) {
  const tid = tenantId() || loadSession()?.tenantId
  if (!tid) throw new Error('PLATFORM_TENANT_ID missing')

  const headers: Record<string, string> = {
    'content-type': 'application/json',
    'x-tenant-id': tid,
  }

  const res = await fetch(`${apiBase()}/internal/events`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      eventType: input.eventType,
      idempotencyKey: input.idempotencyKey,
      payload: {
        ...input.payload,
        tenantAppId:
          (input.payload.tenantAppId as string | undefined) ||
          tenantAppId() ||
          undefined,
      },
    }),
  })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(`event ${res.status}: ${JSON.stringify(body)}`)
  }
  return body
}

export async function reportUsage(input: {
  metricCode: string
  quantity: number
  requestId?: string
}) {
  const key = input.requestId || `usage_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  return postPlatformEvent({
    eventType: 'usage.recorded',
    idempotencyKey: key,
    payload: {
      metricCode: input.metricCode,
      quantity: input.quantity,
      requestId: key,
      tenantAppId: tenantAppId(),
    },
  })
}

export async function reportOrderPaid(input: {
  externalOrderId: string
  amountPaid: number
  partnerCode?: string
}) {
  return postPlatformEvent({
    eventType: 'order.paid',
    idempotencyKey: `order_paid_${input.externalOrderId}`,
    payload: {
      externalOrderId: input.externalOrderId,
      amountPaid: input.amountPaid,
      partnerCode: input.partnerCode,
      accountId: loadSession()?.accountId,
      tenantAppId: tenantAppId(),
    },
  })
}

export { tenantSlug, tenantId, tenantAppId, apiBase }
