export type LevelId = 'L1' | 'L2' | 'L3' | 'L4' | 'L5' | 'L6' | 'L7' | 'L8'

export type CompetencyId =
  | 'listening'
  | 'speaking'
  | 'reading'
  | 'vocab'
  | 'phonics'
  | 'writing'

export type TaskStatus =
  | 'not_started'
  | 'in_progress'
  | 'completed_unverified'
  | 'needs_review'
  | 'mastered'

export type VerifiedStatus = 'unverified' | 'in_review' | 'verified' | 'needs_review'

export type RouteMode = 'domestic' | 'international'

export type ActivityAction =
  | 'complete'
  | 'answer'
  | 'skip'
  | 'parent_verify'
  | 'parent_reject'

export type ActivityCategory = 'listen' | 'speak' | 'read' | 'game' | 'song' | 'review'

export type MpRouteName =
  | 'listen'
  | 'speaking'
  | 'reader'
  | 'word-game'
  | 'songs'
  | 'assessment'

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
  gradeHint: string
  summary: string
  themeColor: string
  weekTheme: string
  unlocked: boolean
  indicators: CompetencyProgress[]
}

export interface LearningActivity {
  activityId: string
  dayIndex: number
  title: string
  category: ActivityCategory
  durationMin: number
  levelId: LevelId
  competencyId: CompetencyId
  contentId: string
  status: TaskStatus
  routeName: MpRouteName
}

export interface ActivityAttempt {
  attemptId: string
  childId: string
  occurredAt: string
  activityId: string
  levelId: LevelId
  competencyId: CompetencyId
  contentId: string
  questionId?: string
  action: ActivityAction
  score?: number
  rawAnswer?: unknown
  evaluationSource: 'rule' | 'parent' | 'speech' | 'self'
  verifiedStatus: VerifiedStatus
  parentNote?: string
  evidenceRef?: string
}

export interface AssessmentItem {
  questionId: string
  prompt: string
  options: Array<{ id: string; label: string }>
  correctId: string
  levelId: LevelId
}

export interface AssessmentResult {
  score: number
  maxScore: number
  suggestedLevel: LevelId
  note: string
  answered: Record<string, string>
  completedAt: string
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
