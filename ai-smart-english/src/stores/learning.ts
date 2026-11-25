import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import {
  CHILD,
  GOAL,
  LEVELS,
  assessmentForLevel,
  buildWeekPlan,
  buildWeeklyReport,
  LISTEN_LESSONS,
  booksForLevel,
  defaultStoryContentId,
  masteryChecklist,
  speakForLevel,
  trackForLevel,
  wordsForLevel,
} from '@/mock/seed'
import type {
  ActivityAttempt,
  AssessmentItem,
  AssessmentResult,
  ChildProfile,
  EnglishGoal,
  LearningActivity,
  LevelDefinition,
  LevelId,
  RouteMode,
  TaskStatus,
  WordPair,
} from '@/types/learning'

const STORAGE_KEY = 'ai_smart_english_l1_l8_v2_curriculum'

function uid(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}

type Persisted = {
  activities: LearningActivity[]
  attempts: ActivityAttempt[]
  assessment: AssessmentResult | null
  goal: EnglishGoal
  levels: LevelDefinition[]
  activeBookId?: string
}

function loadRaw(): Persisted | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as Persisted
  } catch {
    return null
  }
}

function cloneLevels() {
  return LEVELS.map((l) => ({
    ...l,
    indicators: l.indicators.map((i) => ({ ...i })),
  }))
}

/** 合并种子元数据，避免旧 localStorage 缺 gradeHint 等新字段 */
function hydrateLevels(savedLevels?: LevelDefinition[] | null): LevelDefinition[] {
  const base = cloneLevels()
  if (!savedLevels?.length) return base
  return base.map((seed) => {
    const old = savedLevels.find((l) => l.levelId === seed.levelId)
    if (!old) return seed
    return {
      ...seed,
      ...old,
      // 展示用文案以种子为准（含学段标注）
      name: seed.name,
      ageHint: seed.ageHint,
      gradeHint: seed.gradeHint,
      textbookLabel: seed.textbookLabel,
      weekTheme: seed.weekTheme,
      summary: seed.summary,
      themeColor: seed.themeColor,
      indicators: old.indicators?.length ? old.indicators : seed.indicators,
    }
  })
}

export const useLearningStore = defineStore('learning', () => {
  const saved = loadRaw()
  const child = ref(CHILD)
  const goal = ref<EnglishGoal>(saved?.goal ?? { ...GOAL })
  const levels = ref<LevelDefinition[]>(hydrateLevels(saved?.levels))
  const activities = ref<LearningActivity[]>(
    saved?.activities?.length ? saved.activities : buildWeekPlan(goal.value.currentLevel),
  )
  const attempts = ref<ActivityAttempt[]>(saved?.attempts ?? [])
  const assessment = ref<AssessmentResult | null>(saved?.assessment ?? null)
  const activeBookId = ref(
    saved?.activeBookId ?? defaultStoryContentId(goal.value.currentLevel),
  )

  const assessmentItems = computed<AssessmentItem[]>(() => assessmentForLevel(goal.value.currentLevel))
  const wordPairs = computed<WordPair[]>(() => wordsForLevel(goal.value.currentLevel))
  const speakPhrases = computed(() => speakForLevel(goal.value.currentLevel))
  const levelBooks = computed(() => booksForLevel(goal.value.currentLevel))
  const currentLevelMeta = computed(() => levels.value.find((l) => l.levelId === goal.value.currentLevel))
  const curriculumTrack = computed(() => trackForLevel(goal.value.currentLevel))
  const masteryItems = computed(() => masteryChecklist(goal.value.currentLevel))

  const todayActivity = computed(() => {
    const open = activities.value.find(
      (a) => a.status === 'not_started' || a.status === 'in_progress' || a.status === 'needs_review',
    )
    return open ?? activities.value.find((a) => a.status === 'completed_unverified') ?? activities.value[0]
  })

  const progressDims = computed(() => currentLevelMeta.value?.indicators ?? [])

  const completedCount = computed(
    () =>
      activities.value.filter(
        (a) =>
          a.status === 'completed_unverified' || a.status === 'mastered' || a.status === 'needs_review',
      ).length,
  )

  const verifiedCount = computed(() => progressDims.value.reduce((n, d) => n + d.verified, 0))

  const pendingReview = computed(() =>
    activities.value.filter((a) => a.status === 'completed_unverified' || a.status === 'needs_review'),
  )

  const pendingAttempts = computed(() =>
    attempts.value.filter((a) => a.verifiedStatus === 'in_review' || a.verifiedStatus === 'needs_review'),
  )

  const canProposeUpgrade = computed(() => {
    const inds = progressDims.value
    if (!inds.length) return false
    const ok = inds.every((i) => i.verified >= Math.ceil(i.total * 0.6) && i.status === 'verified')
    return ok && goal.value.currentLevel !== 'L8'
  })

  const weeklyReport = computed(() =>
    buildWeeklyReport(
      completedCount.value,
      activities.value.length,
      verifiedCount.value,
      attempts.value
        .filter((a) => a.verifiedStatus === 'needs_review')
        .map((a) => `${a.competencyId} · ${a.activityId}`)
        .slice(0, 3),
      goal.value.currentLevel,
    ),
  )

  function persist() {
    const payload: Persisted = {
      activities: activities.value,
      attempts: attempts.value,
      assessment: assessment.value,
      goal: goal.value,
      levels: levels.value,
      activeBookId: activeBookId.value,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  }

  function recordAttempt(
    partial: Omit<ActivityAttempt, 'attemptId' | 'childId' | 'occurredAt'> & { occurredAt?: string },
  ) {
    const row: ActivityAttempt = {
      attemptId: uid('att'),
      childId: child.value.childId,
      occurredAt: partial.occurredAt ?? new Date().toISOString(),
      ...partial,
    }
    attempts.value.unshift(row)
    persist()
    return row
  }

  function setActivityStatus(activityId: string, status: TaskStatus) {
    const a = activities.value.find((x) => x.activityId === activityId)
    if (!a) return
    a.status = status
    persist()
  }

  function scheduleReinforce(a: LearningActivity) {
    const reinforce: LearningActivity = {
      activityId: uid('reinforce'),
      dayIndex: Math.min(a.dayIndex + 1, 7),
      title: `巩固 · ${a.title}`,
      category: 'review',
      durationMin: 5,
      levelId: a.levelId,
      competencyId: a.competencyId,
      contentId: a.contentId,
      status: 'not_started',
      routeName: a.routeName,
    }
    const sameDayReinforce = activities.value.some(
      (x) =>
        x.category === 'review' &&
        x.contentId === a.contentId &&
        x.dayIndex === reinforce.dayIndex &&
        x.title.startsWith('巩固'),
    )
    if (sameDayReinforce) return
    const insertAt = activities.value.findIndex(
      (x) => x.dayIndex >= reinforce.dayIndex && x.activityId !== a.activityId,
    )
    if (insertAt === -1) activities.value.push(reinforce)
    else activities.value.splice(insertAt, 0, reinforce)
  }

  function completeActivity(
    activityId: string,
    opts?: {
      pass?: boolean
      score?: number
      questionId?: string
      rawAnswer?: unknown
      evaluationSource?: ActivityAttempt['evaluationSource']
    },
  ) {
    const a = activities.value.find((x) => x.activityId === activityId)
    if (!a) return
    const pass = opts?.pass ?? true
    recordAttempt({
      activityId: a.activityId,
      levelId: a.levelId,
      competencyId: a.competencyId,
      contentId: a.contentId,
      questionId: opts?.questionId,
      action: 'complete',
      score: opts?.score,
      rawAnswer: opts?.rawAnswer,
      evaluationSource: opts?.evaluationSource ?? 'rule',
      verifiedStatus: pass ? 'in_review' : 'needs_review',
      evidenceRef: `local:${uid('ev')}`,
    })
    a.status = pass ? 'completed_unverified' : 'needs_review'
    if (!pass) scheduleReinforce(a)
    persist()
  }

  function parentVerifyActivity(activityId: string, approve: boolean, note?: string) {
    const a = activities.value.find((x) => x.activityId === activityId)
    if (!a) return
    recordAttempt({
      activityId: a.activityId,
      levelId: a.levelId,
      competencyId: a.competencyId,
      contentId: a.contentId,
      action: approve ? 'parent_verify' : 'parent_reject',
      evaluationSource: 'parent',
      verifiedStatus: approve ? 'verified' : 'needs_review',
      parentNote: note,
      evidenceRef: `parent:${uid('ev')}`,
    })
    if (approve) {
      a.status = 'mastered'
      const level = levels.value.find((l) => l.levelId === goal.value.currentLevel)
      const ind = level?.indicators.find((i) => i.competencyId === a.competencyId)
      if (ind && ind.verified < ind.total) {
        ind.verified += 1
        ind.status = ind.verified >= Math.ceil(ind.total * 0.6) ? 'verified' : 'in_review'
      }
    } else {
      a.status = 'needs_review'
      scheduleReinforce(a)
    }
    persist()
  }

  function parentVerifyAttempt(attemptId: string, approve: boolean, note?: string) {
    const att = attempts.value.find((x) => x.attemptId === attemptId)
    if (!att) return
    att.verifiedStatus = approve ? 'verified' : 'needs_review'
    att.parentNote = note
    att.evaluationSource = 'parent'
    if (approve && att.activityId) {
      const related = activities.value.find((x) => x.activityId === att.activityId)
      if (related && related.status === 'completed_unverified') {
        parentVerifyActivity(related.activityId, true, note)
        return
      }
    }
    persist()
  }

  function nextLevelId(cur: LevelId): LevelId | null {
    const order: LevelId[] = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8']
    const i = order.indexOf(cur)
    if (i < 0 || i >= order.length - 1) return null
    return order[i + 1]
  }

  function loadLevelPlan(levelId: LevelId, keepAttempts = true) {
    goal.value.currentLevel = levelId
    const lv = levels.value.find((l) => l.levelId === levelId)
    if (lv) lv.unlocked = true
    activities.value = buildWeekPlan(levelId)
    activeBookId.value = defaultStoryContentId(levelId)
    assessment.value = null
    if (!keepAttempts) attempts.value = []
    persist()
  }

  /** 预览/切换到某级内容（演示可解锁；正式升级仍走 confirmLevelUpgrade） */
  function switchToLevel(levelId: LevelId, opts?: { unlock?: boolean }) {
    if (opts?.unlock) {
      const lv = levels.value.find((l) => l.levelId === levelId)
      if (lv) lv.unlocked = true
    }
    const target = levels.value.find((l) => l.levelId === levelId)
    if (!target?.unlocked && levelId !== goal.value.currentLevel) {
      // 演示：允许家长/孩子预览已规划内容，但标记未正式达标
      if (lvUnlockPreviewAllowed(levelId)) {
        loadLevelPlan(levelId, true)
        return { ok: true, message: `已切换到 ${levelId} 内容预览（演示解锁）。` }
      }
      return { ok: false, message: `${levelId} 尚未解锁。` }
    }
    loadLevelPlan(levelId, true)
    return { ok: true, message: `已进入 ${levelId} 学习周。` }
  }

  function lvUnlockPreviewAllowed(levelId: LevelId) {
    // 演示模式：L1–L8 都可预览内容，便于验收全等级
    return ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'].includes(levelId)
  }

  function confirmLevelUpgrade(): { ok: boolean; message: string } {
    if (!canProposeUpgrade.value) {
      return { ok: false, message: '证据不足：各能力维度需达到约 60% 已验证指标，才能申请升级。' }
    }
    const next = nextLevelId(goal.value.currentLevel)
    if (!next) return { ok: false, message: '已在最高等级。' }
    loadLevelPlan(next, true)
    return { ok: true, message: `已升级到 ${next}，并加载新一周任务。` }
  }

  function setActiveBook(contentId: string) {
    activeBookId.value = contentId
    persist()
  }

  function submitAssessment(answered: Record<string, string>) {
    const items = assessmentItems.value
    let right = 0
    for (const item of items) {
      const ans = answered[item.questionId]
      if (ans && ans === item.correctId) right += 1
      recordAttempt({
        activityId: `assess_${goal.value.currentLevel}`,
        levelId: goal.value.currentLevel,
        competencyId: 'listening',
        contentId: `assess_pack_${goal.value.currentLevel}`,
        questionId: item.questionId,
        action: ans ? 'answer' : 'skip',
        rawAnswer: ans || null,
        evaluationSource: 'rule',
        verifiedStatus: ans && ans === item.correctId ? 'in_review' : 'needs_review',
        score: ans && ans === item.correctId ? 1 : 0,
      })
    }
    const ratio = right / Math.max(items.length, 1)
    const order: LevelId[] = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8']
    const cur = goal.value.currentLevel
    const i = order.indexOf(cur)
    let suggestedLevel: LevelId = cur
    if (ratio >= 0.85 && i < order.length - 1) suggestedLevel = order[i + 1]
    else if (ratio < 0.4 && i > 0) suggestedLevel = order[i - 1]

    const result: AssessmentResult = {
      score: right,
      maxScore: items.length,
      suggestedLevel,
      note: `题目来自开源主题对标题库（沪教牛津公开主题 + Storybooks CC BY 同主题自编）。正确 ${right}/${items.length}，建议等级 ${suggestedLevel}；正式定级仍需家长复核。`,
      answered,
      completedAt: new Date().toISOString(),
    }
    assessment.value = result
    persist()
    return result
  }

  function setTargetLevel(level: LevelId) {
    goal.value.targetLevel = level
    persist()
  }

  function setRouteMode(mode: RouteMode) {
    goal.value.routeMode = mode
    persist()
  }

  function setConsent(status: ChildProfile['consentStatus']) {
    child.value = { ...child.value, consentStatus: status }
  }

  function getListenLesson(contentId: string) {
    return LISTEN_LESSONS[contentId]
  }

  function resetDemo() {
    levels.value = cloneLevels()
    goal.value = { ...GOAL }
    child.value = { ...CHILD }
    activities.value = buildWeekPlan('L1')
    attempts.value = []
    assessment.value = null
    activeBookId.value = defaultStoryContentId('L1')
    persist()
  }

  /** 一键解锁 L1–L8 便于验收（演示） */
  function unlockAllLevelsForDemo() {
    levels.value.forEach((l) => {
      l.unlocked = true
    })
    persist()
  }

  return {
    child,
    goal,
    levels,
    activities,
    attempts,
    assessment,
    activeBookId,
    assessmentItems,
    wordPairs,
    speakPhrases,
    levelBooks,
    currentLevelMeta,
    curriculumTrack,
    masteryItems,
    todayActivity,
    progressDims,
    completedCount,
    verifiedCount,
    pendingReview,
    pendingAttempts,
    canProposeUpgrade,
    weeklyReport,
    recordAttempt,
    setActivityStatus,
    completeActivity,
    parentVerifyActivity,
    parentVerifyAttempt,
    confirmLevelUpgrade,
    switchToLevel,
    setActiveBook,
    submitAssessment,
    setTargetLevel,
    setRouteMode,
    setConsent,
    getListenLesson,
    resetDemo,
    unlockAllLevelsForDemo,
  }
})
