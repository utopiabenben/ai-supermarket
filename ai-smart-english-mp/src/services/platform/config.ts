/** Runtime config from Vite env (inject at build). */

function env(name: string, fallback = '') {
  const meta = import.meta as ImportMeta & {
    env?: Record<string, string | undefined>
  }
  const v = meta.env?.[name] || ''
  return (v || fallback).trim()
}

export function apiBase() {
  return env('VITE_PLATFORM_API_URL', 'http://127.0.0.1:3100/api/v1').replace(
    /\/$/,
    '',
  )
}

export function tenantSlug() {
  return env('VITE_PLATFORM_TENANT_SLUG', 'demo-a')
}

export function tenantId() {
  return env('VITE_PLATFORM_TENANT_ID', '')
}

export function tenantAppId() {
  return env('VITE_PLATFORM_TENANT_APP_ID', '')
}

export function gateStrict() {
  return env('VITE_PLATFORM_GATE_STRICT', 'false') === 'true'
}

export function bffBase() {
  // Mini-program must call a deployed HTTPS BFF; H5 may use same-origin proxy later.
  return env('VITE_PLATFORM_BFF_URL', '').replace(/\/$/, '')
}

export function demoEmail() {
  return env('VITE_PLATFORM_DEMO_EMAIL', 'admin-a@example.com')
}

export function demoPassword() {
  return env('VITE_PLATFORM_DEMO_PASSWORD', 'ChangeMe123')
}
