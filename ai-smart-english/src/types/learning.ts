export type LevelId = 'L1' | 'L2' | 'L3' | 'L4' | 'L5' | 'L6' | 'L7' | 'L8'

export type CompetencyId =
  | 'listening'
  | 'speaking'
  | 'reading'
  | 'writing'
  | 'vocab'
  | 'phonics'

export type TaskStatus =
  | 'not_started'
  | 'in_progress'
  | 'completed_unverified'
  | 'mastered'
  | 'needs_review'

export type VerifiedStatus = 'unverified' | 'in_review' | 'verified' | 'needs_review'

export type RouteMode = 'domestic' | 'international'

export type ActivityAction =
  | 'start'
  | 'answer'
  | 'replay'
  | 'complete'
  | 'retry'
  | 'skip'
  | 'parent_verify'
  | 'parent_reject'

export interface ChildProfile {
  childId: string
  nick: string
  age: number
  gradeLabel: string
  consentStatus: 'guardian_agreed' | 'pending'
}

export interface EnglishGoal {
  goalId: string
  childId: string
  routeMode: RouteMode
  currentLevel: LevelId
  targetLevel: LevelId
}

export interface CompetencyProgress {
  competencyId: CompetencyId
  label: string
  verified: number
  total: number
  status: VerifiedStatus
}

export interface LevelDefinition {
  levelId: LevelId
  name: string
  ageHint: string
  /** 大致学段参考（≠正式年级映射） */
  gradeHint: string
  /** 对齐的沪教牛津年级标签 */
  textbookLabel?: string
  summary: string
  indicators: CompetencyProgress[]
  unlocked: boolean
  themeColor: string
  weekTheme: string
}

export interface LearningActivity {
  activityId: string
  dayIndex: number
  title: string
  category: 'listen' | 'speak' | 'read' | 'game' | 'review' | 'assess' | 'write'
  durationMin: number
  levelId: LevelId
  competencyId: CompetencyId
  contentId: string
  status: TaskStatus
  routeName?: string
}

export interface ActivityAttempt {
  attemptId: string
  activityId: string
  childId: string
  levelId: LevelId
  competencyId: CompetencyId
  contentId: string
  questionId?: string
  action: ActivityAction
  occurredAt: string
  rawAnswer?: unknown
  evaluationSource?: 'rule' | 'ai' | 'parent' | 'teacher' | 'mock'
  verifiedStatus?: VerifiedStatus
  evidenceRef?: string
  score?: number
  parentNote?: string
}

export interface AssessmentItem {
  questionId: string
  group: string
  prompt: string
  audioHint: string
  options: { id: string; label: string; imageEmoji: string }[]
  correctId: string
  levelId?: LevelId
}

export interface AssessmentResult {
  score: number
  maxScore: number
  suggestedLevel: LevelId
  note: string
  answered: Record<string, string>
  completedAt: string
}

export type SceneAnim = 'float' | 'bounce' | 'sway' | 'pulse' | 'wiggle' | 'none'

export interface SceneProp {
  id: string
  kind: 'emoji' | 'shape'
  value: string
  x: number
  y: number
  size: number
  anim?: SceneAnim
  rotate?: number
  opacity?: number
}

export interface BookScene {
  sky: [string, string]
  ground: string
  groundHeight?: number
  sun?: boolean
  moon?: boolean
  stars?: boolean
  clouds?: boolean
  props: SceneProp[]
  caption?: string
}

export interface BookPage {
  page: number
  text: string
  cnHint?: string
  imageHint?: string
  /** 真插画 URL（Book Dash / Storybooks 等）；有图时优先于 scene */
  imageUrl?: string
  /** 真人按页朗读 MP3；有则优先于 TTS */
  audioUrl?: string
  scene?: BookScene
  hotspotWords?: string[]
}

export interface BookContent {
  contentId: string
  title: string
  subtitle?: string
  author: string
  illustrator: string
  source: string
  license: string
  levelId: LevelId
  theme: string
  coverEmoji: string
  pages: BookPage[]
  quiz: { questionId: string; prompt: string; options: string[]; correctIndex: number }
  format?: 'pages' | 'epub-mock'
}

export interface WordPair {
  id: string
  word: string
  meaning: string
  emoji: string
  levelId?: LevelId
}

export interface WeeklyReport {
  weekLabel: string
  completedTasks: number
  plannedTasks: number
  verifiedSkills: number
  weakPoints: string[]
  nextActions: string[]
  evidenceNotes: string[]
}

export interface ListenLesson {
  contentId: string
  title: string
  levelId: LevelId
  lines: { text: string; hint: string }[]
  check: {
    questionId: string
    prompt: string
    options: { id: string; label: string; imageEmoji: string }[]
    correctId: string
  }
}
