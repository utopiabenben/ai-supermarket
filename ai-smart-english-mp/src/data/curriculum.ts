import type {
  AssessmentItem,
  CompetencyProgress,
  EnglishGoal,
  LearningActivity,
  LevelDefinition,
  LevelId,
  MpRouteName,
  WeeklyReport,
} from '@/types/learning'
import { listenContentIdForDay } from '@/data/learning'
import { CHILD } from '@/data/profile'
import {
  storybooksContentId,
  storybooksForLevel,
} from '@/services/storybooks/catalog'

export const LEVEL_ORDER: LevelId[] = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8']

function emptyIndicators(): CompetencyProgress[] {
  return [
    { competencyId: 'listening', label: '听力', verified: 0, total: 4, status: 'unverified' },
    { competencyId: 'speaking', label: '口语', verified: 0, total: 3, status: 'unverified' },
    { competencyId: 'reading', label: '绘本理解', verified: 0, total: 3, status: 'unverified' },
    { competencyId: 'vocab', label: '词汇', verified: 0, total: 4, status: 'unverified' },
  ]
}

const META: Array<Omit<LevelDefinition, 'unlocked' | 'indicators'>> = [
  {
    levelId: 'L1',
    name: '起步启蒙',
    ageHint: '4～5岁参考',
    gradeHint: '幼儿园中班前后',
    summary: '愿意听英语、模仿声音和动作',
    themeColor: '#3478F6',
    weekTheme: '问候与动物朋友',
  },
  {
    levelId: 'L2',
    name: '基础发展',
    ageHint: '4～6岁参考',
    gradeHint: '幼儿园中大班',
    summary: '听懂熟悉词汇与简单指令',
    themeColor: '#38B978',
    weekTheme: '公园与动作天气',
  },
  {
    levelId: 'L3',
    name: '稳步提升',
    ageHint: '5～7岁参考',
    gradeHint: '大班～幼小衔接',
    summary: '能跟读短句并理解简单绘本',
    themeColor: '#FFB543',
    weekTheme: '小小厨师与食物',
  },
  {
    levelId: 'L4',
    name: '巩固过渡',
    ageHint: '6～8岁参考',
    gradeHint: '大班～小学一年级',
    summary: '能完成短对话与词汇运用',
    themeColor: '#9377EF',
    weekTheme: '太空旅行与拼读',
  },
  {
    levelId: 'L5',
    name: '自主表达',
    ageHint: '7～9岁参考',
    gradeHint: '一～二年级',
    summary: '能讲述简单经历并读短文',
    themeColor: '#ED6C73',
    weekTheme: '学校一天与书写',
  },
  {
    levelId: 'L6',
    name: '结构发展',
    ageHint: '8～10岁参考',
    gradeHint: '三～四年级',
    summary: '能理解段落并组织简单写作',
    themeColor: '#255DE6',
    weekTheme: '雨天冒险与段落',
  },
  {
    levelId: 'L7',
    name: '综合运用',
    ageHint: '9～11岁参考',
    gradeHint: '四～五年级',
    summary: '能处理多技能综合任务',
    themeColor: '#38B978',
    weekTheme: '城市帮手与介绍',
  },
  {
    levelId: 'L8',
    name: '进阶冲刺',
    ageHint: '10～12岁参考',
    gradeHint: '五～六年级',
    summary: '接近阶段目标，需多源证据复核',
    themeColor: '#9377EF',
    weekTheme: '未来的我与表达',
  },
]

export const LEVELS: LevelDefinition[] = META.map((m, idx) => ({
  ...m,
  unlocked: idx === 0,
  indicators: emptyIndicators(),
}))

export const GOAL: EnglishGoal = {
  goalId: 'goal_l1_domestic',
  childId: CHILD.childId,
  routeMode: 'domestic',
  currentLevel: 'L1',
  targetLevel: 'L2',
}

function act(
  levelId: LevelId,
  dayIndex: number,
  title: string,
  category: LearningActivity['category'],
  competencyId: LearningActivity['competencyId'],
  contentId: string,
  routeName: MpRouteName,
): LearningActivity {
  return {
    activityId: `${levelId.toLowerCase()}_d${dayIndex}_${category}`,
    dayIndex,
    title,
    category,
    durationMin: category === 'song' ? 8 : 6,
    levelId,
    competencyId,
    contentId,
    status: 'not_started',
    routeName,
  }
}

function primaryStorybookContentId(levelId: LevelId): string {
  const book = storybooksForLevel(levelId)[0]
  return book ? storybooksContentId(book.id) : storybooksContentId('0008')
}

/** Simplified 7-day plan aligned with H5 categories. */
export function buildWeekPlan(levelId: LevelId): LearningActivity[] {
  const theme = LEVELS.find((l) => l.levelId === levelId)?.weekTheme || levelId
  return [
    act(levelId, 1, `听 · ${theme}`, 'listen', 'listening', listenContentIdForDay(levelId, 1), 'listen'),
    act(levelId, 2, `词汇 · ${levelId}`, 'game', 'vocab', `vocab_${levelId.toLowerCase()}`, 'word-game'),
    act(levelId, 3, `绘本 · ${theme}`, 'read', 'reading', primaryStorybookContentId(levelId), 'reader'),
    act(levelId, 4, `口语 · ${levelId}`, 'speak', 'speaking', `speak_${levelId.toLowerCase()}`, 'speaking'),
    act(levelId, 5, `歌曲乐园`, 'song', 'listening', `song_${levelId.toLowerCase()}`, 'songs'),
    act(levelId, 6, `听辨巩固`, 'listen', 'listening', listenContentIdForDay(levelId, 2), 'listen'),
    act(levelId, 7, `本周小复盘`, 'review', 'vocab', `review_${levelId.toLowerCase()}`, 'word-game'),
  ]
}

/** Compact L1–L3 assessment bank for mini-program bundle size. */
const BANK: Record<'L1' | 'L2' | 'L3', AssessmentItem[]> = {
  L1: [
    {
      questionId: 'l1_a1',
      levelId: 'L1',
      prompt: 'Hello 的意思是？',
      options: [
        { id: 'a', label: '你好' },
        { id: 'b', label: '再见' },
        { id: 'c', label: '谢谢' },
      ],
      correctId: 'a',
    },
    {
      questionId: 'l1_a2',
      levelId: 'L1',
      prompt: 'cat 是哪种动物？',
      options: [
        { id: 'a', label: '狗' },
        { id: 'b', label: '猫' },
        { id: 'c', label: '鸟' },
      ],
      correctId: 'b',
    },
    {
      questionId: 'l1_a3',
      levelId: 'L1',
      prompt: '听到 apple，该选？',
      options: [
        { id: 'a', label: '🍎' },
        { id: 'b', label: '🐟' },
        { id: 'c', label: '🚗' },
      ],
      correctId: 'a',
    },
    {
      questionId: 'l1_a4',
      levelId: 'L1',
      prompt: 'Nice to meet you. 更接近？',
      options: [
        { id: 'a', label: '很高兴见到你' },
        { id: 'b', label: '我想睡觉' },
        { id: 'c', label: '我要吃饭' },
      ],
      correctId: 'a',
    },
  ],
  L2: [
    {
      questionId: 'l2_a1',
      levelId: 'L2',
      prompt: 'run 是？',
      options: [
        { id: 'a', label: '跑' },
        { id: 'b', label: '睡' },
        { id: 'c', label: '吃' },
      ],
      correctId: 'a',
    },
    {
      questionId: 'l2_a2',
      levelId: 'L2',
      prompt: 'It is sunny. 天气怎样？',
      options: [
        { id: 'a', label: '下雨' },
        { id: 'b', label: '晴天' },
        { id: 'c', label: '下雪' },
      ],
      correctId: 'b',
    },
    {
      questionId: 'l2_a3',
      levelId: 'L2',
      prompt: 'park 是？',
      options: [
        { id: 'a', label: '公园' },
        { id: 'b', label: '厨房' },
        { id: 'c', label: '教室' },
      ],
      correctId: 'a',
    },
    {
      questionId: 'l2_a4',
      levelId: 'L2',
      prompt: 'I can jump. 表示？',
      options: [
        { id: 'a', label: '我会跳' },
        { id: 'b', label: '我很饿' },
        { id: 'c', label: '我想回家' },
      ],
      correctId: 'a',
    },
  ],
  L3: [
    {
      questionId: 'l3_a1',
      levelId: 'L3',
      prompt: 'banana 是？',
      options: [
        { id: 'a', label: '香蕉' },
        { id: 'b', label: '苹果' },
        { id: 'c', label: '沙拉' },
      ],
      correctId: 'a',
    },
    {
      questionId: 'l3_a2',
      levelId: 'L3',
      prompt: 'I like apples. 意思是？',
      options: [
        { id: 'a', label: '我喜欢苹果' },
        { id: 'b', label: '我讨厌苹果' },
        { id: 'c', label: '我在切苹果' },
      ],
      correctId: 'a',
    },
    {
      questionId: 'l3_a3',
      levelId: 'L3',
      prompt: 'chef 是？',
      options: [
        { id: 'a', label: '厨师' },
        { id: 'b', label: '医生' },
        { id: 'c', label: '司机' },
      ],
      correctId: 'a',
    },
    {
      questionId: 'l3_a4',
      levelId: 'L3',
      prompt: 'Yummy! 表达？',
      options: [
        { id: 'a', label: '好吃' },
        { id: 'b', label: '好冷' },
        { id: 'c', label: '好远' },
      ],
      correctId: 'a',
    },
  ],
}

export function assessmentForLevel(levelId: LevelId): AssessmentItem[] {
  if (levelId === 'L1' || levelId === 'L2' || levelId === 'L3') return BANK[levelId]
  // Higher levels reuse L3 bank for MVP bundle.
  return BANK.L3.map((q) => ({ ...q, questionId: `${levelId}_${q.questionId}`, levelId }))
}

export function buildWeeklyReport(
  completed: number,
  planned: number,
  verified: number,
  weak: string[],
  levelId: LevelId = 'L1',
): WeeklyReport {
  const level = LEVELS.find((l) => l.levelId === levelId)
  return {
    weekLabel: `本周（${levelId} · ${level?.weekTheme ?? '学习周'}）`,
    completedTasks: completed,
    plannedTasks: planned,
    verifiedSkills: verified,
    weakPoints: weak.length ? weak : ['暂无明显薄弱点'],
    nextActions: ['继续本级主题听力', '亲子共读一本绘本', '跟读本级口语句'],
    evidenceNotes: [
      '执行足迹：完成任务次数（不等于掌握）',
      '能力证据：答题/口语/家长复核记录',
    ],
  }
}

export function activityRoute(activity: LearningActivity): string {
  switch (activity.routeName) {
    case 'listen':
      return `/pages/learn/listen?contentId=${encodeURIComponent(activity.contentId)}`
    case 'speaking':
      return '/pages/learn/speaking'
    case 'reader': {
      const id = activity.contentId.replace(/^storybooks_/, '')
      return id
        ? `/pages/learn/reader?id=${encodeURIComponent(id)}`
        : '/pages/learn/reader'
    }
    case 'word-game':
      return '/pages/learn/word-game'
    case 'songs':
      return '/pages/songs/list'
    case 'assessment':
      return '/pages/learn/assessment'
    default:
      return '/pages/learn/textbook'
  }
}
