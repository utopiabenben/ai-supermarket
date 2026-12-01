/** Runtime config — must use direct import.meta.env.VITE_* for Vite inject. */

export function apiBase() {
  return (
    import.meta.env.VITE_PLATFORM_API_URL ||
    'https://api.sharedao.site/api/v1'
  ).replace(/\/$/, '')
}

export function tenantSlug() {
  return import.meta.env.VITE_PLATFORM_TENANT_SLUG || 'demo-a'
}

export function tenantId() {
  return import.meta.env.VITE_PLATFORM_TENANT_ID || ''
}

export function tenantAppId() {
  return import.meta.env.VITE_PLATFORM_TENANT_APP_ID || ''
}

export function gateStrict() {
  return import.meta.env.VITE_PLATFORM_GATE_STRICT === 'true'
}

export function bffBase() {
  return (import.meta.env.VITE_PLATFORM_BFF_URL || '').replace(/\/$/, '')
}

export function demoEmail() {
  return import.meta.env.VITE_PLATFORM_DEMO_EMAIL || 'admin-a@example.com'
}

export function demoPassword() {
  return import.meta.env.VITE_PLATFORM_DEMO_PASSWORD || 'ChangeMe123'
}
