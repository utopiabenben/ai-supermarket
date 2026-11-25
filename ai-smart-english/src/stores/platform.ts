import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import {
  fetchEntitlements,
  loadSession,
  loginWithPassword,
  logout as platformLogout,
  reportOrderPaid,
  reportUsage,
  saveSession,
  type PlatformSession,
} from '@/services/platform/client'
import type { PlatformEntitlement } from '@/services/platform/types'

export const usePlatformStore = defineStore('platform', () => {
  const session = ref<PlatformSession | null>(loadSession())
  const entitlements = ref<PlatformEntitlement[]>([])
  const lastError = ref<string | null>(null)
  const busy = ref(false)

  const isLoggedIn = computed(() => !!session.value?.accessToken)
  const displayName = computed(
    () => session.value?.displayName || session.value?.accountId || '',
  )

  function hydrate() {
    session.value = loadSession()
  }

  async function login(email: string, password: string) {
    busy.value = true
    lastError.value = null
    try {
      const result = await loginWithPassword({ email, password })
      session.value = loadSession()
      await refreshEntitlements()
      return result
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

  async function refreshEntitlements() {
    try {
      entitlements.value = await fetchEntitlements()
    } catch (e) {
      lastError.value = e instanceof Error ? e.message : String(e)
      entitlements.value = []
    }
  }

  function hasEntitlement(code: string) {
    return entitlements.value.some((e) => e.code === code && !e.revokedAt)
  }

  async function trackAiUsage(quantity = 1) {
    if (!isLoggedIn.value) return null
    return reportUsage({ metricCode: 'ai.tokens', quantity })
  }

  async function simulatePurchase(amountPaid = 99) {
    if (!isLoggedIn.value) throw new Error('请先登录平台账号')
    const externalOrderId = `aise_${Date.now()}`
    return reportOrderPaid({ externalOrderId, amountPaid })
  }

  /** Dev helper: restore session object after external token set */
  function setSession(next: PlatformSession | null) {
    saveSession(next)
    session.value = next
  }

  return {
    session,
    entitlements,
    lastError,
    busy,
    isLoggedIn,
    displayName,
    hydrate,
    login,
    logout,
    refreshEntitlements,
    hasEntitlement,
    trackAiUsage,
    simulatePurchase,
    setSession,
  }
})
