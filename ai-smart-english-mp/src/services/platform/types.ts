export type PlatformLoginResult = {
  accessToken: string
  refreshToken: string
  account: { id: string; displayName?: string | null }
  membership: {
    id: string
    tenantId: string
    roleCodes: string[]
  } | null
}

export type PlatformEntitlement = {
  id: string
  code: string
  value: unknown
  startsAt: string
  endsAt?: string | null
  revokedAt?: string | null
}

export type PlatformEventType =
  | 'user.registered'
  | 'order.paid'
  | 'order.refunded'
  | 'usage.recorded'
  | 'share.clicked'
