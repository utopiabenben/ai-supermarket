/**
 * 学习内容数据（从 H5 版 ai-smart-english 的 mock/levelContent.ts 与 mock/books.ts 迁移）。
 * 当前按等级 L1 提供；后续接入中台内容服务后可替换为远端数据。
 */

export type LevelId = 'L1' | 'L2' | 'L3' | 'L4' | 'L5' | 'L6' | 'L7' | 'L8'

export type WordPair = {
  id: string
  word: string
  meaning: string
  emoji: string
}

export type ListenLine = { text: string; hint: string }

export type ListenLesson = {
  contentId: string
  title: string
  levelId: LevelId
  lines: ListenLine[]
  check: {
    questionId: string
    prompt: string
    options: Array<{ id: string; label: string; imageEmoji: string }>
    correctId: string
  }
}

export type SceneProp = { value: string; x: number; y: number; size: number }

export type BookPage = {
  text: string
  cnHint: string
  hotspotWords?: string[]
  scene: {
    sky: [string, string]
    ground: string
    sun?: boolean
    clouds?: boolean
    stars?: boolean
    props: SceneProp[]
  }
}

export type Book = {
  contentId: string
  title: string
  subtitle: string
  levelId: LevelId
  coverEmoji: string
  pages: BookPage[]
  quiz: { questionId: string; prompt: string; options: string[]; correctIndex: number }
}

const p = (value: string, x: number, y: number, size: number): SceneProp => ({
  value,
  x,
  y,
  size,
})

export const WORD_BANK: Record<LevelId, WordPair[]> = {
  L1: [
    { id: 'l1w1', word: 'cat', meaning: '猫', emoji: '🐱' },
    { id: 'l1w2', word: 'dog', meaning: '狗', emoji: '🐶' },
    { id: 'l1w3', word: 'bird', meaning: '鸟', emoji: '🐦' },
    { id: 'l1w4', word: 'fish', meaning: '鱼', emoji: '🐟' },
    { id: 'l1w5', word: 'apple', meaning: '苹果', emoji: '🍎' },
    { id: 'l1w6', word: 'book', meaning: '书', emoji: '📖' },
  ],
  L2: [
    { id: 'l2w1', word: 'run', meaning: '跑', emoji: '🏃' },
    { id: 'l2w2', word: 'jump', meaning: '跳', emoji: '🦘' },
    { id: 'l2w3', word: 'sunny', meaning: '晴天', emoji: '☀️' },
    { id: 'l2w4', word: 'rainy', meaning: '下雨', emoji: '🌧️' },
    { id: 'l2w5', word: 'park', meaning: '公园', emoji: '🏞️' },
    { id: 'l2w6', word: 'kite', meaning: '风筝', emoji: '🪁' },
  ],
  L3: [
    { id: 'l3w1', word: 'apple', meaning: '苹果', emoji: '🍎' },
    { id: 'l3w2', word: 'banana', meaning: '香蕉', emoji: '🍌' },
    { id: 'l3w3', word: 'salad', meaning: '沙拉', emoji: '🥗' },
    { id: 'l3w4', word: 'wash', meaning: '洗', emoji: '🧼' },
    { id: 'l3w5', word: 'yummy', meaning: '好吃', emoji: '😋' },
    { id: 'l3w6', word: 'chef', meaning: '厨师', emoji: '👨‍🍳' },
  ],
  L4: [
    { id: 'l4w1', word: 'rocket', meaning: '火箭', emoji: '🚀' },
    { id: 'l4w2', word: 'moon', meaning: '月亮', emoji: '🌕' },
    { id: 'l4w3', word: 'star', meaning: '星星', emoji: '⭐' },
    { id: 'l4w4', word: 'space', meaning: '太空', emoji: '🌌' },
    { id: 'l4w5', word: 'planet', meaning: '行星', emoji: '🪐' },
    { id: 'l4w6', word: 'bright', meaning: '明亮', emoji: '✨' },
  ],
  L5: [
    { id: 'l5w1', word: 'school', meaning: '学校', emoji: '🏫' },
    { id: 'l5w2', word: 'teacher', meaning: '老师', emoji: '👩‍🏫' },
    { id: 'l5w3', word: 'read', meaning: '阅读', emoji: '📖' },
    { id: 'l5w4', word: 'write', meaning: '书写', emoji: '✏️' },
    { id: 'l5w5', word: 'share', meaning: '分享', emoji: '🤝' },
    { id: 'l5w6', word: 'friend', meaning: '朋友', emoji: '👫' },
  ],
  L6: [
    { id: 'l6w1', word: 'rain', meaning: '雨', emoji: '🌧️' },
    { id: 'l6w2', word: 'boots', meaning: '靴子', emoji: '🥾' },
    { id: 'l6w3', word: 'puddle', meaning: '水坑', emoji: '💦' },
    { id: 'l6w4', word: 'rainbow', meaning: '彩虹', emoji: '🌈' },
    { id: 'l6w5', word: 'umbrella', meaning: '雨伞', emoji: '☂️' },
    { id: 'l6w6', word: 'adventure', meaning: '冒险', emoji: '🧭' },
  ],
  L7: [
    { id: 'l7w1', word: 'doctor', meaning: '医生', emoji: '🧑‍⚕️' },
    { id: 'l7w2', word: 'firefighter', meaning: '消防员', emoji: '🧑‍🚒' },
    { id: 'l7w3', word: 'teacher', meaning: '老师', emoji: '👩‍🏫' },
    { id: 'l7w4', word: 'helper', meaning: '帮手', emoji: '🦸' },
    { id: 'l7w5', word: 'safe', meaning: '安全', emoji: '🛡️' },
    { id: 'l7w6', word: 'city', meaning: '城市', emoji: '🏙️' },
  ],
  L8: [
    { id: 'l8w1', word: 'future', meaning: '未来', emoji: '🔮' },
    { id: 'l8w2', word: 'scientist', meaning: '科学家', emoji: '🧑‍🔬' },
    { id: 'l8w3', word: 'story', meaning: '故事', emoji: '📚' },
    { id: 'l8w4', word: 'learn', meaning: '学习', emoji: '🎓' },
    { id: 'l8w5', word: 'dream', meaning: '梦想', emoji: '💭' },
    { id: 'l8w6', word: 'today', meaning: '今天', emoji: '🌅' },
  ],
}

export const SPEAK_BANK: Record<LevelId, string[]> = {
  L1: ['Hello!', 'Hi, cat!', 'Nice to meet you.'],
  L2: ['I can run.', 'I can jump.', 'It is sunny.'],
  L3: ['I like apples.', 'Yummy salad!', 'I am a little chef.'],
  L4: ['Blast off!', 'I see the moon.', 'The stars are bright.'],
  L5: ['I go to school.', 'I read a book.', 'I write my name.'],
  L6: ['It is raining.', 'I put on boots.', 'I see a rainbow.'],
  L7: ['Doctors help people.', 'Firefighters keep us safe.', 'Thank you, helpers!'],
  L8: ['I wonder who I will be.', 'I will keep learning.', 'My future starts today!'],
}

export const LISTEN_LESSONS: ListenLesson[] = [
  {
    contentId: 'listen_l1_hello',
    title: '问候儿歌 Hello',
    levelId: 'L1',
    lines: [
      { text: 'Hello!', hint: '你好' },
      { text: 'Hello, friends!', hint: '你好，朋友们' },
      { text: 'Nice to meet you.', hint: '很高兴见到你' },
    ],
    check: {
      questionId: 'l1_hello_q',
      prompt: '听到 Hello 时，你可以说？',
      options: [
        { id: 'a', label: 'Hello!', imageEmoji: '🙂' },
        { id: 'b', label: 'Sleep!', imageEmoji: '😴' },
        { id: 'c', label: 'Run!', imageEmoji: '🏃' },
      ],
      correctId: 'a',
    },
  },
  {
    contentId: 'listen_l1_animals',
    title: '动物听音找图',
    levelId: 'L1',
    lines: [
      { text: 'cat', hint: '猫' },
      { text: 'dog', hint: '狗' },
      { text: 'bird', hint: '鸟' },
    ],
    check: {
      questionId: 'l1_animal_q',
      prompt: '听到 cat 选哪一个？',
      options: [
        { id: 'a', label: '狗', imageEmoji: '🐶' },
        { id: 'b', label: '猫', imageEmoji: '🐱' },
        { id: 'c', label: '鱼', imageEmoji: '🐟' },
      ],
      correctId: 'b',
    },
  },
  {
    contentId: 'listen_l1_action',
    title: '动作指令',
    levelId: 'L1',
    lines: [
      { text: 'Clap your hands', hint: '拍手' },
      { text: 'Stamp your feet', hint: '跺脚' },
      { text: 'Sit down', hint: '坐下' },
    ],
    check: {
      questionId: 'l1_action_q',
      prompt: '听到 Clap your hands 该做什么？',
      options: [
        { id: 'a', label: '拍手', imageEmoji: '👏' },
        { id: 'b', label: '坐下', imageEmoji: '🪑' },
        { id: 'c', label: '睡觉', imageEmoji: '🛏️' },
      ],
      correctId: 'a',
    },
  },
  {
    contentId: 'listen_l2_park',
    title: '公园指令歌',
    levelId: 'L2',
    lines: [
      { text: 'Run in the park', hint: '在公园跑' },
      { text: 'Jump up high', hint: '往高处跳' },
      { text: 'Fly a kite', hint: '放风筝' },
    ],
    check: {
      questionId: 'l2_park_q',
      prompt: 'Fly a kite 是？',
      options: [
        { id: 'a', label: '放风筝', imageEmoji: '🪁' },
        { id: 'b', label: '睡觉', imageEmoji: '😴' },
        { id: 'c', label: '游泳', imageEmoji: '🏊' },
      ],
      correctId: 'a',
    },
  },
  {
    contentId: 'listen_l2_weather',
    title: '天气小听力',
    levelId: 'L2',
    lines: [
      { text: 'It is sunny', hint: '晴天' },
      { text: 'It is rainy', hint: '下雨' },
      { text: 'It is windy', hint: '有风' },
    ],
    check: {
      questionId: 'l2_weather_q',
      prompt: 'sunny 是？',
      options: [
        { id: 'a', label: '晴天', imageEmoji: '☀️' },
        { id: 'b', label: '下雪', imageEmoji: '❄️' },
        { id: 'c', label: '黑夜', imageEmoji: '🌙' },
      ],
      correctId: 'a',
    },
  },
]

export const BOOKS: Book[] = [
  {
    contentId: 'book_animal_friends',
    title: 'Animal Friends',
    subtitle: '小狐狸找朋友',
    levelId: 'L1',
    coverEmoji: '🦊',
    pages: [
      {
        text: 'Hello! I am Fox.',
        cnHint: '你好！我是小狐狸。',
        hotspotWords: ['Hello', 'Fox'],
        scene: {
          sky: ['#9ad8ff', '#e8f4ff'],
          ground: '#8fd48a',
          sun: true,
          clouds: true,
          props: [p('🦊', 48, 58, 88), p('🌼', 18, 72, 28), p('🌸', 78, 74, 26)],
        },
      },
      {
        text: 'Hello, cat!',
        cnHint: '你好，小猫！',
        hotspotWords: ['cat'],
        scene: {
          sky: ['#9ad8ff', '#fff6e8'],
          ground: '#95d98f',
          sun: true,
          clouds: true,
          props: [p('🦊', 28, 58, 78), p('🐱', 68, 56, 82), p('🧶', 52, 78, 24)],
        },
      },
      {
        text: 'Hello, dog!',
        cnHint: '你好，小狗！',
        hotspotWords: ['dog'],
        scene: {
          sky: ['#b6e7ff', '#ffe9d6'],
          ground: '#9adb93',
          sun: true,
          clouds: true,
          props: [p('🦊', 22, 58, 72), p('🐱', 42, 60, 70), p('🐶', 70, 54, 86), p('🦴', 82, 78, 22)],
        },
      },
      {
        text: 'Hello, bird!',
        cnHint: '你好，小鸟！',
        hotspotWords: ['bird'],
        scene: {
          sky: ['#89d2ff', '#dff3ff'],
          ground: '#8fd48a',
          sun: true,
          clouds: true,
          props: [p('🌳', 18, 48, 90), p('🐦', 55, 28, 48), p('🦊', 70, 60, 70)],
        },
      },
      {
        text: 'We play together.',
        cnHint: '我们一起玩。',
        scene: {
          sky: ['#9ad8ff', '#ffe8f4'],
          ground: '#8fd48a',
          sun: true,
          clouds: true,
          props: [p('🦊', 22, 58, 70), p('🐱', 42, 60, 68), p('🐶', 62, 56, 72), p('🐦', 78, 30, 40), p('⚽', 50, 78, 30)],
        },
      },
      {
        text: 'We are friends!',
        cnHint: '我们是好朋友！',
        hotspotWords: ['friends'],
        scene: {
          sky: ['#ffd6f0', '#c9e8ff'],
          ground: '#9adb93',
          sun: true,
          stars: true,
          props: [p('💖', 50, 22, 42), p('🦊', 28, 58, 74), p('🐱', 50, 56, 74), p('🐶', 72, 58, 74)],
        },
      },
    ],
    quiz: {
      questionId: 'book_animal_q1',
      prompt: '故事里谁先说 Hello？',
      options: ['Fox 小狐狸', 'Car 汽车', 'Cake 蛋糕'],
      correctIndex: 0,
    },
  },
  {
    contentId: 'book_my_family',
    title: 'My Family',
    subtitle: '这是我的家',
    levelId: 'L1',
    coverEmoji: '🏠',
    pages: [
      {
        text: 'This is my home.',
        cnHint: '这是我的家。',
        scene: {
          sky: ['#87ceeb', '#fff1d6'],
          ground: '#7ecf7a',
          sun: true,
          clouds: true,
          props: [p('🏠', 50, 48, 110), p('🌳', 18, 52, 70), p('👧', 78, 62, 56)],
        },
      },
      {
        text: 'This is my mum.',
        cnHint: '这是我的妈妈。',
        hotspotWords: ['mum'],
        scene: {
          sky: ['#b7e4ff', '#ffe8f2'],
          ground: '#efe0c8',
          props: [p('🛋️', 50, 70, 70), p('👩', 42, 48, 78), p('👧', 62, 52, 64), p('💕', 52, 24, 30)],
        },
      },
      {
        text: 'This is my dad.',
        cnHint: '这是我的爸爸。',
        hotspotWords: ['dad'],
        scene: {
          sky: ['#b7e4ff', '#e8fff2'],
          ground: '#efe0c8',
          props: [p('👨', 38, 48, 80), p('👧', 60, 52, 64), p('⚽', 78, 72, 28)],
        },
      },
      {
        text: 'This is my family.',
        cnHint: '这是我的家人。',
        hotspotWords: ['family'],
        scene: {
          sky: ['#ffd9e8', '#c9e8ff'],
          ground: '#efe0c8',
          sun: true,
          props: [p('👩', 28, 50, 70), p('👨', 48, 48, 74), p('👧', 68, 52, 66), p('🏠', 85, 30, 40)],
        },
      },
      {
        text: 'I love my family!',
        cnHint: '我爱我的家人！',
        scene: {
          sky: ['#ffcce0', '#ffe9b0'],
          ground: '#efe0c8',
          stars: true,
          props: [p('❤️', 50, 28, 48), p('👩', 30, 55, 68), p('👨', 50, 52, 72), p('👧', 70, 55, 66)],
        },
      },
    ],
    quiz: {
      questionId: 'book_family_q1',
      prompt: '故事最后一句是什么？',
      options: ['I love my family!', 'I love my car!', 'I love cake!'],
      correctIndex: 0,
    },
  },
]

/** 当前等级（后续接中台学习档案后由后端下发）。 */
export const CURRENT_LEVEL: LevelId = 'L1'
