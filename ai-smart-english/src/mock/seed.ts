import { trackForLevel } from '@/curriculum/shanghaiOxford'
import type {
  ChildProfile,
  CompetencyProgress,
  EnglishGoal,
  LevelDefinition,
  LevelId,
  WeeklyReport,
} from '@/types/learning'
import { BOOKS } from './books'
import {
  assessmentForLevel,
  buildWeekPlan,
  wordsForLevel,
  speakForLevel,
} from './levelContent'

export { BOOKS, getBook, booksForLevel, defaultBookForLevel } from './books'
export {
  LISTEN_LESSONS,
  WORD_BANK,
  SPEAK_BANK,
  assessmentForLevel,
  buildWeekPlan,
  wordsForLevel,
  speakForLevel,
  defaultStoryContentId,
  LEVEL_ORDER,
} from './levelContent'
export {
  LEVEL_CURRICULUM,
  masteryChecklist,
  unitsForLevel,
  trackForLevel,
} from '@/curriculum/shanghaiOxford'

export const CHILD: ChildProfile = {
  childId: 'child_l1_demo',
  nick: '豆芽',
  age: 5,
  gradeLabel: '幼儿园大班',
  consentStatus: 'guardian_agreed',
}

export const GOAL: EnglishGoal = {
  goalId: 'goal_l1_domestic',
  childId: CHILD.childId,
  routeMode: 'domestic',
  currentLevel: 'L1',
  targetLevel: 'L2',
}

function emptyIndicators(withWriting: boolean, withPhonics: boolean): CompetencyProgress[] {
  const base: CompetencyProgress[] = [
    { competencyId: 'listening', label: '听力', verified: 0, total: 4, status: 'unverified' },
    { competencyId: 'speaking', label: '口语', verified: 0, total: 3, status: 'unverified' },
    { competencyId: 'reading', label: '绘本理解', verified: 0, total: 3, status: 'unverified' },
    { competencyId: 'vocab', label: '词汇', verified: 0, total: 4, status: 'unverified' },
  ]
  if (withPhonics) {
    base.push({ competencyId: 'phonics', label: '拼读', verified: 0, total: 3, status: 'unverified' })
  }
  if (withWriting) {
    base.push({ competencyId: 'writing', label: '写作', verified: 0, total: 3, status: 'unverified' })
  }
  return base
}

const META: {
  levelId: LevelId
  name: string
  ageHint: string
  gradeHint: string
  summary: string
  themeColor: string
  weekTheme: string
}[] = [
  { levelId: 'L1', name: '起步启蒙', ageHint: '4～5岁参考', gradeHint: '幼儿园中班前后', summary: '愿意听英语、模仿声音和动作', themeColor: '#3478F6', weekTheme: '问候与动物朋友' },
  { levelId: 'L2', name: '基础发展', ageHint: '4～6岁参考', gradeHint: '幼儿园中大班', summary: '听懂熟悉词汇与简单指令', themeColor: '#38B978', weekTheme: '公园与动作天气' },
  { levelId: 'L3', name: '稳步提升', ageHint: '5～7岁参考', gradeHint: '大班～幼小衔接', summary: '能跟读短句并理解简单绘本', themeColor: '#FFB543', weekTheme: '小小厨师与食物' },
  { levelId: 'L4', name: '巩固过渡', ageHint: '6～8岁参考', gradeHint: '大班～小学一年级', summary: '能完成短对话与词汇运用', themeColor: '#9377EF', weekTheme: '太空旅行与拼读' },
  { levelId: 'L5', name: '自主表达', ageHint: '7～9岁参考', gradeHint: '一～二年级', summary: '能讲述简单经历并读短文', themeColor: '#ED6C73', weekTheme: '学校一天与书写' },
  { levelId: 'L6', name: '结构发展', ageHint: '8～10岁参考', gradeHint: '三～四年级', summary: '能理解段落并组织简单写作', themeColor: '#255DE6', weekTheme: '雨天冒险与段落' },
  { levelId: 'L7', name: '综合运用', ageHint: '9～11岁参考', gradeHint: '四～五年级', summary: '能处理多技能综合任务', themeColor: '#38B978', weekTheme: '城市帮手与介绍' },
  { levelId: 'L8', name: '进阶冲刺', ageHint: '10～12岁参考', gradeHint: '五～六年级', summary: '接近阶段目标，需多源证据复核', themeColor: '#9377EF', weekTheme: '未来的我与表达' },
]

export const LEVELS: LevelDefinition[] = META.map((m, idx) => {
  const track = trackForLevel(m.levelId)
  return {
    ...m,
    gradeHint: track.gradeLabel || m.gradeHint,
    textbookLabel: track.textbook,
    weekTheme: track.units[0] ? `${track.units[0].moduleZh} · ${track.units[0].unitZh}` : m.weekTheme,
    unlocked: idx === 0,
    indicators: emptyIndicators(idx >= 4, idx >= 3),
  }
})

export const WEEK_PLAN = buildWeekPlan('L1')
export const DEMO_BOOK = BOOKS[0]
export const WORD_PAIRS = wordsForLevel('L1')
export const ASSESSMENT_ITEMS = assessmentForLevel('L1')
export const SPEAK_PHRASES = speakForLevel('L1')

export function buildWeeklyReport(
  completed: number,
  planned: number,
  verified: number,
  weak: string[],
  levelId: LevelId = 'L1',
): WeeklyReport {
  const level = LEVELS.find((l) => l.levelId === levelId)
  const book = BOOKS.find((b) => b.levelId === levelId) ?? DEMO_BOOK
  return {
    weekLabel: `本周（${levelId} · ${level?.weekTheme ?? '学习周'}）`,
    completedTasks: completed,
    plannedTasks: planned,
    verifiedSkills: verified,
    weakPoints: weak.length ? weak : ['暂无明显薄弱点'],
    nextActions: ['继续本级主题听力', `亲子共读 ${book.title}`, '跟读本级口语句'],
    evidenceNotes: [
      '执行足迹：完成任务次数与时长（不等于掌握）',
      '能力证据：独立答题/理解题/家长复核记录',
    ],
  }
}
