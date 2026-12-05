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

/**
 * Demo login gate: explicit env flag wins; otherwise enabled outside
 * production only, so demo credentials never ship reachable in prod builds.
 */
export function demoLoginEnabled() {
  const flag = import.meta.env.VITE_PLATFORM_DEMO_LOGIN
  if (flag === 'true') return true
  if (flag === 'false') return false
  return import.meta.env.MODE !== 'production'
}

export function speechApiUrl() {
  return (import.meta.env.VITE_SPEECH_API_URL || '').replace(/\/$/, '')
}

/** Base like https://api.sharedao.site/api/speech (no trailing slash). */
export function speechTtsBaseUrl() {
  const explicit = (import.meta.env.VITE_SPEECH_TTS_BASE || '').replace(/\/$/, '')
  if (explicit) return explicit
  const assess = speechApiUrl()
  if (!assess) return 'https://api.sharedao.site/api/speech'
  return assess.replace(/\/assess\/?$/i, '') || 'https://api.sharedao.site/api/speech'
}

export function applicationKey() {
  return import.meta.env.VITE_PLATFORM_APPLICATION_KEY || 'ai-smart-english'
}
