import type { Router } from 'vue-router'
import { Message } from '@arco-design/web-vue'
import { usePlatformStore } from '@/stores/platform'

/** Routes that require platform login (subscription/entitlement gate). */
const REQUIRE_LOGIN = new Set([
  'parent-home',
  'parent-weekly',
  'song-factory',
  'speaking',
  'assessment',
])

/** Routes that require learning.basic entitlement when gate is strict. */
const REQUIRE_LEARNING = new Set([
  'speaking',
  'assessment',
  'reader',
  'listen',
  'word-game',
])

export function installPlatformGuard(router: Router) {
  router.beforeEach(async (to) => {
    const strict = import.meta.env.VITE_PLATFORM_GATE_STRICT === 'true'
    const name = String(to.name || '')
    if (!REQUIRE_LOGIN.has(name) && !REQUIRE_LEARNING.has(name)) return true

    const platform = usePlatformStore()
    platform.hydrate()

    if (REQUIRE_LOGIN.has(name) && !platform.isLoggedIn) {
      Message.warning('请先登录 SaaS 中台账号')
      return { name: 'platform-login', query: { redirect: to.fullPath } }
    }

    if (!platform.isLoggedIn) return true

    if (!platform.entitlements.length) {
      await platform.refreshEntitlements()
    }

    if (strict && REQUIRE_LEARNING.has(name)) {
      const ok =
        platform.hasEntitlement('learning.basic') ||
        platform.entitlements.some((e) => !e.revokedAt)
      if (!ok) {
        Message.error('当前租户无有效学习权益，请先订阅套餐')
        return { name: 'parent-home' }
      }
    }

    return true
  })
}
