import { gateStrict } from '@/services/platform/config'
import { usePlatformStore } from '@/stores/platform'

/** Pages that require login. */
const REQUIRE_LOGIN = new Set([
  '/pages/home/home',
  '/pages/learn/learn',
  '/pages/learn/textbook',
  '/pages/learn/assessment',
  '/pages/learn/week-plan',
  '/pages/learn/level-map',
  '/pages/learn/report',
  '/pages/learn/word-game',
  '/pages/learn/listen',
  '/pages/learn/reader',
  '/pages/learn/speaking',
  '/pages/parent/parent',
  '/pages/parent/weekly',
  '/pages/songs/list',
  '/pages/songs/player',
])

/** Pages that require learning entitlement when gate is strict. */
const REQUIRE_LEARNING = new Set([
  '/pages/learn/learn',
  '/pages/learn/textbook',
  '/pages/learn/assessment',
  '/pages/learn/week-plan',
  '/pages/learn/level-map',
  '/pages/learn/report',
  '/pages/learn/word-game',
  '/pages/learn/listen',
  '/pages/learn/reader',
  '/pages/learn/speaking',
  '/pages/songs/list',
  '/pages/songs/player',
])

const PAGE_LABEL: Record<string, string> = {
  '/pages/songs/list': '歌曲乐园',
  '/pages/songs/player': '歌曲播放',
  '/pages/learn/textbook': '课本枢纽',
  '/pages/learn/learn': '课本枢纽',
  '/pages/learn/assessment': '能力测评',
  '/pages/learn/week-plan': '周计划',
  '/pages/learn/level-map': '成长地图',
  '/pages/learn/report': '学习周报',
  '/pages/parent/weekly': '学习周报',
  '/pages/learn/word-game': '单词连连看',
  '/pages/learn/listen': '听力练习',
  '/pages/learn/reader': '绘本阅读',
  '/pages/learn/speaking': '口语练习',
}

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

  // 每次进受保护页都刷新权益，避免「后台已开通、本地仍是空」
  if (platform.isLoggedIn && needLearning) {
    await platform.refreshEntitlements()
  }

  if (gateStrict() && needLearning && !platform.hasLearning) {
    const label = PAGE_LABEL[path] || '该功能'
    const netHint = platform.lastError
      ? `\n\n同步失败：${platform.lastError.slice(0, 80)}`
      : ''
    // 不要静默 reLaunch 到家长页，否则用户会以为「歌曲乐园」点成了「家长小屋」
    const goParent = await new Promise<boolean>((resolve) => {
      uni.showModal({
        title: '需要学习权益',
        content: `「${label}」需要开通学习权益后才能进入。是否前往家长小屋订阅？${netHint}`,
        confirmText: '去开通',
        cancelText: '先看看',
        success: (res) => resolve(!!res.confirm),
        fail: () => resolve(false),
      })
    })
    if (goParent) {
      uni.navigateTo({ url: '/pages/parent/parent' })
    }
    return false
  }

  return true
}
