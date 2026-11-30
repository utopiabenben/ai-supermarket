import { gateStrict } from '@/services/platform/config'
import { usePlatformStore } from '@/stores/platform'

/** Pages that require login. */
const REQUIRE_LOGIN = new Set([
  '/pages/home/home',
  '/pages/learn/learn',
  '/pages/parent/parent',
  '/pages/songs/list',
  '/pages/songs/player',
])

/** Pages that require learning entitlement when gate is strict. */
const REQUIRE_LEARNING = new Set([
  '/pages/learn/learn',
  '/pages/songs/list',
  '/pages/songs/player',
])

export async function ensureAccess(path: string): Promise<boolean> {
  const platform = usePlatformStore()
  platform.hydrate()

  const needLogin = REQUIRE_LOGIN.has(path)
  const needLearning = REQUIRE_LEARNING.has(path)

  if (!needLogin && !needLearning) return true

  if (needLogin && !platform.isLoggedIn) {
    uni.showToast({ title: '请先登录', icon: 'none' })
    uni.reLaunch({ url: '/pages/login/login' })
    return false
  }

  if (platform.isLoggedIn && !platform.entitlements.length) {
    await platform.refreshEntitlements()
  }

  if (gateStrict() && needLearning && !platform.hasLearning) {
    uni.showToast({ title: '无学习权益，请先订阅', icon: 'none' })
    uni.switchTab
      ? uni.navigateTo({ url: '/pages/home/home' })
      : uni.reLaunch({ url: '/pages/home/home' })
    return false
  }

  return true
}
