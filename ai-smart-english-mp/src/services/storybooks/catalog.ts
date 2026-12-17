import type { LevelId } from '@/types/learning'
import { songAssetUrl } from '@/services/songs'

/** Storybooks Canada / African Storybook（CC BY） */
export type StorybooksMeta = {
  id: string
  title: string
  author: string
  illustrator: string
  reader: string
  description: string
  levelId: LevelId
  theme: string
  ageHint: string
  license: 'CC BY' | 'CC BY-NC'
}

export const STORYBOOKS_CATALOG: StorybooksMeta[] = [
  {
    id: '0008',
    title: 'What are you doing?',
    author: 'African Storybook',
    illustrator: 'African Storybook',
    reader: 'Storybooks Canada narrator',
    description: 'Everyday actions — easy first listen.',
    levelId: 'L1',
    theme: '日常动作',
    ageHint: '4–6',
    license: 'CC BY',
  },
  {
    id: '0004',
    title: 'Goat, Dog and Cow',
    author: 'African Storybook',
    illustrator: 'African Storybook',
    reader: 'Storybooks Canada narrator',
    description: 'Three animal friends and a simple tale.',
    levelId: 'L1',
    theme: '动物朋友',
    ageHint: '4–6',
    license: 'CC BY',
  },
  {
    id: '0001',
    title: 'A very tall man',
    author: 'African Storybook',
    illustrator: 'African Storybook',
    reader: 'Storybooks Canada narrator',
    description: 'Things that are too small for a very tall man.',
    levelId: 'L2',
    theme: '对比与描述',
    ageHint: '4–7',
    license: 'CC BY',
  },
  {
    id: '0087',
    title: 'I like to read!',
    author: 'African Storybook',
    illustrator: 'African Storybook',
    reader: 'Storybooks Canada narrator',
    description: 'A joyful celebration of reading.',
    levelId: 'L2',
    theme: '阅读兴趣',
    ageHint: '4–7',
    license: 'CC BY',
  },
  {
    id: '0141',
    title: 'Chicken and Millipede',
    author: 'African Storybook',
    illustrator: 'African Storybook',
    reader: 'Storybooks Canada narrator',
    description: 'Two creatures and a surprising friendship.',
    levelId: 'L3',
    theme: '故事理解',
    ageHint: '5–8',
    license: 'CC BY',
  },
  {
    id: '0158',
    title: 'Hen and Eagle',
    author: 'African Storybook',
    illustrator: 'African Storybook',
    reader: 'Storybooks Canada narrator',
    description: 'Why hen and eagle went different ways.',
    levelId: 'L3',
    theme: '寓言故事',
    ageHint: '5–8',
    license: 'CC BY',
  },
  {
    id: '0006',
    title: 'Anansi and Wisdom',
    author: 'African Storybook',
    illustrator: 'African Storybook',
    reader: 'Storybooks Canada narrator',
    description: 'Anansi tries to keep all the wisdom.',
    levelId: 'L4',
    theme: '智慧与分享',
    ageHint: '6–9',
    license: 'CC BY',
  },
  {
    id: '0111',
    title: 'Why hippos have no hair',
    author: 'African Storybook',
    illustrator: 'African Storybook',
    reader: 'Storybooks Canada narrator',
    description: 'A funny why-story about hippos.',
    levelId: 'L4',
    theme: '趣味科普故事',
    ageHint: '6–9',
    license: 'CC BY',
  },
  {
    id: '0201',
    title: 'Donkey Child',
    author: 'African Storybook',
    illustrator: 'African Storybook',
    reader: 'Storybooks Canada narrator',
    description: 'A child and a donkey on a journey.',
    levelId: 'L5',
    theme: '旅程',
    ageHint: '7–10',
    license: 'CC BY',
  },
  {
    id: '0066',
    title: 'Nozibele and the three hairs',
    author: 'African Storybook',
    illustrator: 'African Storybook',
    reader: 'Storybooks Canada narrator',
    description: 'A girl, a journey, and three hairs.',
    levelId: 'L5',
    theme: '冒险',
    ageHint: '7–10',
    license: 'CC BY',
  },
  {
    id: '0072',
    title: "The Honeyguide's revenge",
    author: 'African Storybook',
    illustrator: 'African Storybook',
    reader: 'Storybooks Canada narrator',
    description: 'A bird teaches a lesson about sharing.',
    levelId: 'L6',
    theme: '自然与分享',
    ageHint: '8–11',
    license: 'CC BY',
  },
  {
    id: '0294',
    title: "Grandma's bananas",
    author: 'African Storybook',
    illustrator: 'African Storybook',
    reader: 'Storybooks Canada narrator',
    description: 'Family, food and grandma’s bananas.',
    levelId: 'L6',
    theme: '家庭',
    ageHint: '8–11',
    license: 'CC BY',
  },
  {
    id: '0262',
    title: 'Magozwe',
    author: 'African Storybook',
    illustrator: 'African Storybook',
    reader: 'Storybooks Canada narrator',
    description: 'A longer story about hope and help.',
    levelId: 'L7',
    theme: '成长',
    ageHint: '9–12',
    license: 'CC BY',
  },
  {
    id: '0315',
    title: "Sakima's song",
    author: 'African Storybook',
    illustrator: 'African Storybook',
    reader: 'Storybooks Canada narrator',
    description: 'Music and courage in Sakima’s story.',
    levelId: 'L7',
    theme: '勇气与音乐',
    ageHint: '9–12',
    license: 'CC BY',
  },
  {
    id: '0110',
    title: 'A Tiny Seed: Wangari Maathai',
    author: 'African Storybook',
    illustrator: 'African Storybook',
    reader: 'Storybooks Canada narrator',
    description: 'The story of Wangari Maathai and trees.',
    levelId: 'L8',
    theme: '梦想与改变',
    ageHint: '10–12',
    license: 'CC BY',
  },
  {
    id: '0324',
    title: 'The day I left home for the city',
    author: 'African Storybook',
    illustrator: 'African Storybook',
    reader: 'Storybooks Canada narrator',
    description: 'Leaving home and starting something new.',
    levelId: 'L8',
    theme: '未来与旅程',
    ageHint: '10–12',
    license: 'CC BY',
  },
]

export function storybooksContentId(id: string) {
  return `storybooks_${id}`
}

export function storybooksById(id: string) {
  return STORYBOOKS_CATALOG.find((b) => b.id === id) ?? null
}

export function storybooksForLevel(levelId: LevelId) {
  const list = STORYBOOKS_CATALOG.filter((b) => b.levelId === levelId)
  return list.length ? list : STORYBOOKS_CATALOG.filter((b) => b.levelId === 'L1')
}

/** 经国内源站代理后的绝对地址 */
export function storybooksAssetUrl(path: string) {
  const p = path.startsWith('/') ? path : `/${path}`
  const withPrefix = p.startsWith('/storybooks/') ? p : `/storybooks${p}`
  return songAssetUrl(withPrefix)
}

export function storybooksCoverUrl(id: string) {
  return storybooksAssetUrl(`/images/${id}/01.jpg`)
}

export function storybooksPageHtmlUrl(id: string) {
  // COS 无目录索引，固定拉 index.html
  return storybooksAssetUrl(`/stories/en/${id}/index.html`)
}

export function storybooksPageAudioUrl(id: string, pageNum: number) {
  const nn = String(pageNum).padStart(2, '0')
  return storybooksAssetUrl(`/audio/en/${id}/mp3/${nn}.mp3`)
}

export function shelfItemFromStory(meta: StorybooksMeta) {
  return {
    id: meta.id,
    contentId: storybooksContentId(meta.id),
    title: meta.title,
    theme: meta.theme,
    description: meta.description,
    coverUrl: storybooksCoverUrl(meta.id),
    ageHint: meta.ageHint,
    license: meta.license,
  }
}
