/**
 * 信息架构
 *
 * 顶栏：
 * 1. 英语超市 —— 卡片展示 4 个产品，点进去再进分类/单页
 * 2. 学习跟踪 —— 功能：学习任务 + 学习报告
 * 3. 成长档案 —— 功能：等级地图 / 掌握清单
 *
 * 英语超市内 4 个产品：
 * - 课本学习、能力测评、绘本乐园、歌曲跟唱
 */

export type TopTabId = 'market' | 'track' | 'archive'
export type ProductId = 'textbook' | 'assessment' | 'reader' | 'songs'

export interface ProductDef {
  id: ProductId
  name: string
  blurb: string
  icon: string
  homePath: string
}

export const TOP_TABS: { id: TopTabId; name: string; path: string }[] = [
  { id: 'market', name: '英语超市', path: '/child' },
  { id: 'track', name: '学习跟踪', path: '/child/week-plan' },
  { id: 'archive', name: '成长档案', path: '/child/level-map' },
]

export const PRODUCTS: Record<ProductId, ProductDef> = {
  textbook: {
    id: 'textbook',
    name: '课本学习',
    blurb: '沪教牛津主题对齐：听、说、词练习',
    icon: '📘',
    homePath: '/child/textbook',
  },
  assessment: {
    id: 'assessment',
    name: '能力测评',
    blurb: '独立定级与能力证据',
    icon: '✅',
    homePath: '/child/assessment',
  },
  reader: {
    id: 'reader',
    name: '绘本乐园',
    blurb: 'Storybooks 开源有声阅读',
    icon: '📚',
    homePath: '/child/reader',
  },
  songs: {
    id: 'songs',
    name: '歌曲跟唱',
    blurb: '歌曲工厂独立学习页',
    icon: '🎵',
    homePath: '/child/songs',
  },
}

export const PRODUCT_ORDER: ProductId[] = ['textbook', 'assessment', 'reader', 'songs']

/** 学习跟踪（功能包） */
export const TRACK_FEATURES = [
  { key: 'weekly', name: '学习任务', path: '/child/week-plan', icon: '📆' },
  { key: 'report', name: '学习报告', path: '/child/report', icon: '📈' },
] as const

export function topTabFromPath(path: string): TopTabId {
  if (path.startsWith('/child/level-map') || path.startsWith('/child/archive')) return 'archive'
  if (
    path.startsWith('/child/week-plan') ||
    path.startsWith('/child/report') ||
    path.startsWith('/child/track')
  ) {
    return 'track'
  }
  return 'market'
}

export function productFromPath(path: string): ProductId | null {
  if (path.startsWith('/child/assessment')) return 'assessment'
  if (path.startsWith('/child/reader')) return 'reader'
  if (path.startsWith('/child/songs')) return 'songs'
  if (
    path.startsWith('/child/textbook') ||
    path.startsWith('/child/listen') ||
    path.startsWith('/child/speaking') ||
    path.startsWith('/child/word-game')
  ) {
    return 'textbook'
  }
  return null
}
