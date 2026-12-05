import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import {
  fetchEntitlements,
  loadSession,
  loginWithPassword,
  loginWithWeChat,
  logout as platformLogout,
  type PlatformSession,
} from '@/services/platform/client'
import { demoEmail, demoLoginEnabled, demoPassword, gateStrict } from '@/services/platform/config'
import type { PlatformEntitlement } from '@/services/platform/types'

export const usePlatformStore = defineStore('platform', () => {
  const session = ref<PlatformSession | null>(loadSession())
  const entitlements = ref<PlatformEntitlement[]>([])
  const lastError = ref<string | null>(null)
  const busy = ref(false)
  const lastWxCode = ref<string>('')

  const isLoggedIn = computed(() => !!session.value?.accessToken)
  const displayName = computed(
    () => session.value?.displayName || session.value?.accountId || '',
  )
  const hasLearning = computed(() => {
    const hasBasic = entitlements.value.some(
      (e) => e.code === 'learning.basic' && !e.revokedAt,
    )
    if (hasBasic) return true
    // Strict production gate: only learning.basic unlocks learning pages.
    if (gateStrict()) return false
    // Dev / non-strict: any entitlement or logged-in session is enough to demo.
    return entitlements.value.some((e) => !e.revokedAt) || isLoggedIn.value
  })

  function hydrate() {
    session.value = loadSession()
  }

  async function refreshEntitlements() {
    try {
      entitlements.value = await fetchEntitlements()
      // 同步本地会话（可能在 ensureTenantContext 后更新了 token）
      session.value = loadSession()
      lastError.value = null
    } catch (e) {
      lastError.value = e instanceof Error ? e.message : String(e)
      // 刷新失败时保留旧权益，避免「刚开通却被清空成未订阅」
    }
  }

  async function login(email: string, password: string) {
    busy.value = true
    lastError.value = null
    try {
      await loginWithPassword({ email, password })
      session.value = loadSession()
      await refreshEntitlements()
    } catch (e) {
      lastError.value = e instanceof Error ? e.message : String(e)
      throw e
    } finally {
      busy.value = false
    }
  }

  /** Production path: WeChat only. Never silently falls back to demo. */
  async function loginWeChat() {
    busy.value = true
    lastError.value = null
    try {
      const r = await loginWithWeChat()
      lastWxCode.value = r.jsCode || ''
      if (r.mode === 'wechat' && r.result) {
        session.value = loadSession()
        await refreshEntitlements()
        return { mode: 'wechat' as const }
      }
      throw new Error('微信登录失败：未拿到有效会话，请检查中台 AppID/Secret 与合法域名')
    } catch (e) {
      lastError.value = e instanceof Error ? e.message : String(e)
      throw e
    } finally {
      busy.value = false
    }
  }

  /** Explicit demo login (dev only). */
  async function loginDemo() {
    if (!demoLoginEnabled()) {
      throw new Error('演示登录未启用')
    }
    return login(demoEmail(), demoPassword())
  }

  /** @deprecated Prefer loginWeChat + loginDemo. Kept for older callers. */
  async function loginWeChatOrDemo() {
    try {
      return await loginWeChat()
    } catch (e) {
      if (!demoLoginEnabled()) throw e
      await loginDemo()
      return { mode: 'fallback-password' as const, jsCode: lastWxCode.value }
    }
  }

  function logout() {
    platformLogout()
    session.value = null
    entitlements.value = []
  }

  function hasEntitlement(code: string) {
    return entitlements.value.some((e) => e.code === code && !e.revokedAt)
  }

  return {
    session,
    entitlements,
    lastError,
    busy,
    lastWxCode,
    isLoggedIn,
    displayName,
    hasLearning,
    hydrate,
    login,
    loginWeChat,
    loginDemo,
    loginWeChatOrDemo,
    logout,
    refreshEntitlements,
    hasEntitlement,
  }
})
