import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import {
  fetchEntitlements,
  loadSession,
  loginWithPassword,
  loginWithWeChat,
  logout as platformLogout,
  saveSession,
  type PlatformSession,
} from '@/services/platform/client'
import { demoEmail, demoPassword, gateStrict } from '@/services/platform/config'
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
    if (
      entitlements.value.some(
        (e) => e.code === 'learning.basic' && !e.revokedAt,
      )
    ) {
      return true
    }
    // When gate is not strict, any active entitlement counts as pass.
    if (!gateStrict()) {
      return (
        entitlements.value.some((e) => !e.revokedAt) || isLoggedIn.value
      )
    }
    return entitlements.value.some((e) => !e.revokedAt)
  })

  function hydrate() {
    session.value = loadSession()
  }

  async function refreshEntitlements() {
    try {
      entitlements.value = await fetchEntitlements()
    } catch (e) {
      lastError.value = e instanceof Error ? e.message : String(e)
      entitlements.value = []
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

  async function loginWeChatOrDemo() {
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
      // Dev fallback: demo password after capturing wx code
      await loginWithPassword({
        email: demoEmail(),
        password: demoPassword(),
      })
      session.value = loadSession()
      if (lastWxCode.value) {
        const s = loadSession()
        if (s) {
          s.wxOpenIdHint = lastWxCode.value.slice(0, 8)
          saveSession(s)
          session.value = s
        }
      }
      await refreshEntitlements()
      return { mode: 'fallback-password' as const, jsCode: lastWxCode.value }
    } catch (e) {
      lastError.value = e instanceof Error ? e.message : String(e)
      throw e
    } finally {
      busy.value = false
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
    loginWeChatOrDemo,
    logout,
    refreshEntitlements,
    hasEntitlement,
  }
})
