import type { LevelId } from '@/types/learning'

/** Book Dash 精选书架：CC BY 4.0，须署名并链接 bookdash.org */
export interface BookDashMeta {
  slug: string
  title: string
  creator: string
  description: string
  levelId: LevelId
  theme: string
  /** 适龄参考，仅展示 */
  ageHint: string
}

export const BOOKDASH_ORIGIN = 'https://bookdash.github.io/bookdash-books'

/**
 * 按 L1–L8 主题挑选的英文绘本（均可商用，CC BY 4.0）。
 * 内容托管于 Book Dash GitHub Pages。
 */
export const BOOKDASH_CATALOG: BookDashMeta[] = [
  {
    slug: 'come-back-cat',
    title: 'Come Back, Cat!',
    creator: 'Nicola Rijsdijk, Karen Lilje, Sam Scarborough',
    description: 'A playful cat who will not stay in her basket.',
    levelId: 'L1',
    theme: '宠物与指令',
    ageHint: '4–6',
  },
  {
    slug: 'a-house-for-mouse',
    title: 'A House for Mouse',
    creator: 'Book Dash volunteers',
    description: 'Little Mouse looks for a place to call home.',
    levelId: 'L1',
    theme: '家与朋友',
    ageHint: '4–6',
  },
  {
    slug: 'sleepy-mr-sloth',
    title: 'Sleepy Mr Sloth',
    creator: 'Book Dash volunteers',
    description: 'A sleepy sloth and a gentle forest day.',
    levelId: 'L2',
    theme: '动物与动作',
    ageHint: '4–7',
  },
  {
    slug: 'hippo-wants-to-dance',
    title: 'Hippo Wants to Dance',
    creator: 'Book Dash volunteers',
    description: 'Hippo finds the joy of moving to the beat.',
    levelId: 'L2',
    theme: '动作与表达',
    ageHint: '4–7',
  },
  {
    slug: 'a-beautiful-day',
    title: 'A Beautiful Day',
    creator: 'Raeesah Vawda, Lindy Pelzl, Elana Bregin',
    description: 'A picnic day that everyone wants to join.',
    levelId: 'L3',
    theme: '食物与聚会',
    ageHint: '5–8',
  },
  {
    slug: 'amazing-daisy',
    title: 'Amazing Daisy',
    creator: 'Book Dash volunteers',
    description: 'Daisy discovers what makes her amazing.',
    levelId: 'L3',
    theme: '自信与成长',
    ageHint: '5–8',
  },
  {
    slug: 'bathtub-safari',
    title: 'Bathtub Safari',
    creator: 'Book Dash volunteers',
    description: 'An imaginary safari begins in the bathtub.',
    levelId: 'L4',
    theme: '想象与冒险',
    ageHint: '6–9',
  },
  {
    slug: 'tortoise-finds-his-home',
    title: 'Tortoise Finds His Home',
    creator: 'Book Dash volunteers',
    description: 'Tortoise searches for the place he belongs.',
    levelId: 'L4',
    theme: '旅程与回家',
    ageHint: '6–9',
  },
  {
    slug: 'when-i-grow-up',
    title: 'When I Grow Up',
    creator: 'Book Dash volunteers',
    description: 'Dreams about who I might become.',
    levelId: 'L5',
    theme: '学校与梦想',
    ageHint: '7–10',
  },
  {
    slug: 'sizwes-smile',
    title: "Sizwe's Smile",
    creator: 'Book Dash volunteers',
    description: 'A smile that travels and comes home again.',
    levelId: 'L5',
    theme: '情感与分享',
    ageHint: '7–10',
  },
  {
    slug: 'there-must-be-a-rainbow',
    title: 'There Must Be a Rainbow',
    creator: 'Book Dash volunteers',
    description: 'After the rain, hope appears in colour.',
    levelId: 'L6',
    theme: '天气与希望',
    ageHint: '8–11',
  },
  {
    slug: 'walking-together',
    title: 'Walking Together',
    creator: 'Book Dash volunteers',
    description: 'Friends and family walking side by side.',
    levelId: 'L6',
    theme: '陪伴与旅程',
    ageHint: '8–11',
  },
  {
    slug: 'i-will-help-you',
    title: 'I Will Help You',
    creator: 'Book Dash volunteers',
    description: 'Helping others in a busy community.',
    levelId: 'L7',
    theme: '社区与帮助',
    ageHint: '9–12',
  },
  {
    slug: 'together-were-strong',
    title: "Together We're Strong",
    creator: 'Book Dash volunteers',
    description: 'We are stronger when we stand together.',
    levelId: 'L7',
    theme: '团结与勇气',
    ageHint: '9–12',
  },
  {
    slug: 'gracas-dream',
    title: "Graça's Dream",
    creator: 'Book Dash volunteers',
    description: 'A dream about learning and a better future.',
    levelId: 'L8',
    theme: '未来与学习',
    ageHint: '10–12',
  },
  {
    slug: 'singing-the-truth',
    title: 'Singing the Truth',
    creator: 'Book Dash volunteers',
    description: 'A story about voice, courage and truth.',
    levelId: 'L8',
    theme: '表达与真实',
    ageHint: '10–12',
  },
]

export function bookdashContentId(slug: string) {
  return `bookdash_${slug}`
}

export function parseBookdashSlug(contentId: string): string | null {
  return contentId.startsWith('bookdash_') ? contentId.slice('bookdash_'.length) : null
}

export function bookdashForLevel(levelId: LevelId) {
  const list = BOOKDASH_CATALOG.filter((b) => b.levelId === levelId)
  return list.length ? list : BOOKDASH_CATALOG.filter((b) => b.levelId === 'L1')
}

export function bookdashBySlug(slug: string) {
  return BOOKDASH_CATALOG.find((b) => b.slug === slug) ?? null
}

export function bookdashCoverUrl(slug: string) {
  return `${BOOKDASH_ORIGIN}/${slug}/en/images/cover.jpg`
}

export function bookdashPageUrl(slug: string) {
  // 经 Vite 代理，避免部分网络直连 GitHub Pages 不稳定
  return `/bookdash-books/${slug}/en/`
}
