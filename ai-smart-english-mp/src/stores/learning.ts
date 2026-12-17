import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import {
  assessmentForLevel,
  buildWeekPlan,
  buildWeeklyReport,
  GOAL,
  LEVEL_ORDER,
  LEVELS,
} from '@/data/curriculum'
import { CHILD } from '@/data/profile'
import { emitLearningEvent } from '@/services/events'
import type {
  ActivityAttempt,
  AssessmentItem,
  AssessmentResult,
  ChildProfile,
  EnglishGoal,
  LearningActivity,
  LevelDefinition,
  LevelId,
  TaskStatus,
} from '@/types/learning'

function normalizeChild(raw?: ChildProfile | null): ChildProfile {
  const base = { ...CHILD, ...(raw || {}) }
  // 清掉历史演示昵称
  if (!base.nick || base.nick === '豆芽' || base.childId === 'child_mp_demo') {
    base.nick = base.nick && base.nick !== '豆芽' ? base.nick : '小朋友'
    base.childId = 'child_default'
  }
  if (base.consentStatus !== 'guardian_agreed' && base.consentStatus !== 'pending') {
    base.consentStatus = 'guardian_agreed'
  }
  return base
}

const STORAGE_KEY = 'aise.mp.learning.v2'

/** 旧周计划 contentId（emoji 绘本 / 未对齐听力课）迁移到当前课表，保留按天进度 */
function normalizeActivities(
  list: LearningActivity[] | undefined,
  levelId: LevelId,
): LearningActivity[] {
  const fresh = buildWeekPlan(levelId)
  if (!list?.length) return fresh
  const stale = list.some(
    (a) =>
      a.contentId.startsWith('book_') ||
      /^listen_l\d+$/i.test(a.contentId) ||
      /^listen_l\d+_2$/i.test(a.contentId),
  )
  if (!stale && list.length === fresh.length) return list
  return fresh.map((f) => {
    const old = list.find((a) => a.dayIndex === f.dayIndex && a.routeName === f.routeName)
    return old ? { ...f, status: old.status, activityId: old.activityId } : f
  })
}

function uid(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}

type Persisted = {
  activities: LearningActivity[]
  attempts: ActivityAttempt[]
  assessment: AssessmentResult | null
  goal: EnglishGoal
  levels: LevelDefinition[]
  child?: ChildProfile
}

function loadRaw(): Persisted | null {
  try {
    const raw = uni.getStorageSync(STORAGE_KEY)
    if (!raw) return null
    return (typeof raw === 'string' ? JSON.parse(raw) : raw) as Persisted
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

function hydrateLevels(savedLevels?: LevelDefinition[] | null): LevelDefinition[] {
  const base = cloneLevels()
  if (!savedLevels?.length) return base
  return base.map((seed) => {
    const old = savedLevels.find((l) => l.levelId === seed.levelId)
    if (!old) return seed
    return {
      ...seed,
      unlocked: old.unlocked || seed.unlocked,
      indicators: old.indicators?.length ? old.indicators : seed.indicators,
    }
  })
}

export const useLearningStore = defineStore('learning', () => {
  const saved = loadRaw()
  const child = ref(normalizeChild(saved?.child))
  const goal = ref<EnglishGoal>(saved?.goal ?? { ...GOAL })
  const levels = ref<LevelDefinition[]>(hydrateLevels(saved?.levels))
  const activities = ref<LearningActivity[]>(
    normalizeActivities(saved?.activities, goal.value.currentLevel),
  )
  const attempts = ref<ActivityAttempt[]>(saved?.attempts ?? [])
  const assessment = ref<AssessmentResult | null>(saved?.assessment ?? null)

  const assessmentItems = computed<AssessmentItem[]>(() =>
    assessmentForLevel(goal.value.currentLevel),
  )
  const currentLevelMeta = computed(() =>
    levels.value.find((l) => l.levelId === goal.value.currentLevel),
  )

  const todayActivity = computed(() => {
    const open = activities.value.find(
      (a) =>
        a.status === 'not_started' ||
        a.status === 'in_progress' ||
        a.status === 'needs_review',
    )
    return (
      open ??
      activities.value.find((a) => a.status === 'completed_unverified') ??
      activities.value[0]
    )
  })

  const progressDims = computed(() => currentLevelMeta.value?.indicators ?? [])

  const completedCount = computed(
    () =>
      activities.value.filter(
        (a) =>
          a.status === 'completed_unverified' ||
          a.status === 'mastered' ||
          a.status === 'needs_review',
      ).length,
  )

  const verifiedCount = computed(() =>
    progressDims.value.reduce((n, d) => n + d.verified, 0),
  )

  const pendingReview = computed(() =>
    activities.value.filter(
      (a) => a.status === 'completed_unverified' || a.status === 'needs_review',
    ),
  )

  const canProposeUpgrade = computed(() => {
    const inds = progressDims.value
    if (!inds.length) return false
    const ok = inds.every(
      (i) => i.verified >= Math.ceil(i.total * 0.6) && i.status === 'verified',
    )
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
      child: child.value,
    }
    uni.setStorageSync(STORAGE_KEY, JSON.stringify(payload))
  }

  function recordAttempt(
    partial: Omit<ActivityAttempt, 'attemptId' | 'childId' | 'occurredAt'> & {
      occurredAt?: string
    },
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
    const same = activities.value.some(
      (x) =>
        x.category === 'review' &&
        x.contentId === a.contentId &&
        x.dayIndex === reinforce.dayIndex &&
        x.title.startsWith('巩固'),
    )
    if (same) return
    activities.value.push(reinforce)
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
    void emitLearningEvent('usage.recorded', {
      kind: 'activity.complete',
      activityId: a.activityId,
      levelId: a.levelId,
      pass,
    })
  }

  /** Complete today's open activity of a given route, or first matching plan item. */
  function completeByRoute(
    routeName: LearningActivity['routeName'],
    opts?: Parameters<typeof completeActivity>[1],
  ) {
    const open =
      activities.value.find(
        (a) =>
          a.routeName === routeName &&
          (a.status === 'not_started' ||
            a.status === 'in_progress' ||
            a.status === 'needs_review'),
      ) || activities.value.find((a) => a.routeName === routeName)
    if (!open) return null
    if (open.status === 'not_started') open.status = 'in_progress'
    completeActivity(open.activityId, opts)
    return open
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
        ind.status =
          ind.verified >= Math.ceil(ind.total * 0.6) ? 'verified' : 'in_review'
      }
    } else {
      a.status = 'needs_review'
      scheduleReinforce(a)
    }
    persist()
    void emitLearningEvent('usage.recorded', {
      kind: 'parent.verify',
      activityId,
      approve,
    })
  }

  function nextLevelId(cur: LevelId): LevelId | null {
    const i = LEVEL_ORDER.indexOf(cur)
    if (i < 0 || i >= LEVEL_ORDER.length - 1) return null
    return LEVEL_ORDER[i + 1]
  }

  function loadLevelPlan(levelId: LevelId, keepAttempts = true) {
    goal.value.currentLevel = levelId
    const lv = levels.value.find((l) => l.levelId === levelId)
    if (lv) lv.unlocked = true
    activities.value = buildWeekPlan(levelId)
    assessment.value = null
    if (!keepAttempts) attempts.value = []
    persist()
  }

  function switchToLevel(levelId: LevelId) {
    loadLevelPlan(levelId, true)
    return { ok: true, message: `已进入 ${levelId} 学习周。` }
  }

  function confirmLevelUpgrade(): { ok: boolean; message: string } {
    if (!canProposeUpgrade.value) {
      return {
        ok: false,
        message: '证据不足：各能力维度需达到约 60% 已验证指标，才能申请升级。',
      }
    }
    const next = nextLevelId(goal.value.currentLevel)
    if (!next) return { ok: false, message: '已在最高等级。' }
    loadLevelPlan(next, true)
    void emitLearningEvent('usage.recorded', { kind: 'level.upgrade', to: next })
    return { ok: true, message: `已升级到 ${next}，并加载新一周任务。` }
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
        verifiedStatus:
          ans && ans === item.correctId ? 'in_review' : 'needs_review',
        score: ans && ans === item.correctId ? 1 : 0,
      })
    }
    const ratio = right / Math.max(items.length, 1)
    const cur = goal.value.currentLevel
    const i = LEVEL_ORDER.indexOf(cur)
    let suggestedLevel: LevelId = cur
    if (ratio >= 0.85 && i < LEVEL_ORDER.length - 1) suggestedLevel = LEVEL_ORDER[i + 1]
    else if (ratio < 0.4 && i > 0) suggestedLevel = LEVEL_ORDER[i - 1]

    const result: AssessmentResult = {
      score: right,
      maxScore: items.length,
      suggestedLevel,
      note: `正确 ${right}/${items.length}，建议等级 ${suggestedLevel}；正式定级仍需家长复核。`,
      answered,
      completedAt: new Date().toISOString(),
    }
    assessment.value = result
    // Apply suggested level plan for the week.
    loadLevelPlan(suggestedLevel, true)
    void emitLearningEvent('usage.recorded', {
      kind: 'assessment.done',
      score: right,
      suggestedLevel,
    })
    return result
  }

  function setChildNick(nick: string) {
    const cleaned = String(nick || '').trim().slice(0, 12) || '小朋友'
    child.value = { ...child.value, nick: cleaned }
    persist()
  }

  function resetProgress() {
    levels.value = cloneLevels()
    goal.value = { ...GOAL }
    child.value = { ...CHILD }
    activities.value = buildWeekPlan('L1')
    attempts.value = []
    assessment.value = null
    persist()
  }

  return {
    child,
    goal,
    levels,
    activities,
    attempts,
    assessment,
    assessmentItems,
    currentLevelMeta,
    todayActivity,
    progressDims,
    completedCount,
    verifiedCount,
    pendingReview,
    canProposeUpgrade,
    weeklyReport,
    recordAttempt,
    setActivityStatus,
    completeActivity,
    completeByRoute,
    parentVerifyActivity,
    confirmLevelUpgrade,
    switchToLevel,
    submitAssessment,
    setChildNick,
    resetProgress,
    persist,
  }
})
