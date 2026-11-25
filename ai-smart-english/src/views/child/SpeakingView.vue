<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import AppShell from '@/components/AppShell.vue'
import AudioButton from '@/components/AudioButton.vue'
import SpeechPractice from '@/components/SpeechPractice.vue'
import type { SpeechAssessResult } from '@/services/speech/types'
import { useLearningStore } from '@/stores/learning'

const store = useLearningStore()
const idx = ref(0)
const last = ref<SpeechAssessResult | null>(null)
const finished = ref(false)
const scores = ref<number[]>([])
const attempts = ref(0)

watch(
  () => store.goal.currentLevel,
  () => {
    idx.value = 0
    last.value = null
    finished.value = false
    scores.value = []
    attempts.value = 0
  },
)

const stars = computed(() => {
  const s = last.value?.score ?? 0
  if (s >= 90) return 5
  if (s >= 80) return 4
  if (s >= 65) return 3
  if (s >= 50) return 2
  if (s > 0) return 1
  return 0
})

function onAssessed(res: SpeechAssessResult) {
  last.value = res
  attempts.value += 1
  scores.value.push(res.score)
  store.recordAttempt({
    activityId: store.activities.find((a) => a.category === 'speak')?.activityId ?? 'speak',
    levelId: store.goal.currentLevel,
    competencyId: 'speaking',
    contentId: `speak_${store.goal.currentLevel}`,
    questionId: `phrase_${idx.value}`,
    action: 'answer',
    evaluationSource: res.mock ? 'mock' : 'ai',
    verifiedStatus: 'in_review',
    score: res.score,
    rawAnswer: {
      provider: res.provider,
      phrase: store.speakPhrases[idx.value],
      transcript: res.transcript,
      accuracy: res.accuracy,
      fluency: res.fluency,
    },
  })
}

function next() {
  const wasMock = last.value?.mock !== false
  last.value = null
  if (idx.value < store.speakPhrases.length - 1) {
    idx.value += 1
    return
  }
  const avg = scores.value.reduce((a, b) => a + b, 0) / Math.max(scores.value.length, 1)
  const activityId = store.activities.find((a) => a.category === 'speak')?.activityId
  if (activityId) {
    store.completeActivity(activityId, {
      pass: avg >= 60 || scores.value.length > 0,
      score: Math.round(avg),
      evaluationSource: wasMock ? 'mock' : 'ai',
      rawAnswer: { scores: scores.value, avg },
    })
  }
  finished.value = true
}

function retry() {
  last.value = null
}
</script>

<template>
  <AppShell
    mode="child"
    active="speaking"
    title="开口说英语"
    :subtitle="`${store.goal.currentLevel} · ${store.currentLevelMeta?.weekTheme || ''}`"
    chip="口语启蒙"
  >
    <section class="speak-card">
      <header class="speak-head">
        <div>
          <h2>和 AI 小伙伴说英语</h2>
          <p>听一遍 → 跟读一句 → 看反馈</p>
        </div>
        <span class="tag purple">{{ idx + 1 }} / {{ store.speakPhrases.length }}</span>
      </header>

      <!-- 1. 目标句 -->
      <div class="phrase-card">
        <div class="phrase-text">{{ store.speakPhrases[idx] }}</div>
        <AudioButton :text-hint="store.speakPhrases[idx]" label="播放" variant="secondary" :rate="0.86" />
      </div>

      <!-- 2. 录音区（单一主操作） -->
      <div v-if="!finished && !last" class="action-panel">
        <SpeechPractice
          :key="`${store.goal.currentLevel}-${idx}`"
          :phrase="store.speakPhrases[idx]"
          :child-id="store.child.childId"
          @assessed="onAssessed"
        />
        <p class="consent">录音前需要监护人授权</p>
      </div>

      <!-- 3. 结果 -->
      <div v-if="last && !finished" class="result-panel">
        <div class="result-main">
          <div class="stars" aria-label="星级">{{ '★'.repeat(stars) }}{{ '☆'.repeat(5 - stars) }}</div>
          <div class="score">{{ last.score }} 分</div>
          <p class="feedback">{{ last.feedback }}</p>
          <p v-if="last.transcript" class="meta">识别到：{{ last.transcript }}</p>
          <p class="meta">
            <span v-if="last.accuracy != null">准确 {{ last.accuracy }}</span>
            <span v-if="last.fluency != null"> · 流畅 {{ last.fluency }}</span>
            <span v-if="last.completeness != null"> · 完整 {{ last.completeness }}</span>
          </p>
        </div>
        <div class="result-actions">
          <button class="button secondary" type="button" @click="retry">再试一次</button>
          <button class="button" type="button" @click="next">
            {{ idx < store.speakPhrases.length - 1 ? '下一句' : '完成本次' }}
          </button>
        </div>
      </div>

      <div v-if="finished" class="done-panel">
        <p>口语练习已完成，等待家长复核。</p>
      </div>
    </section>

    <template #aside>
      <div class="stack">
        <div class="card">
          <div class="card-title">我的表达练习</div>
          <p class="tiny-note">{{ finished ? '本轮已完成' : last ? '本句已评分' : '还没开始录音' }}</p>
          <div class="sep" />
          <div class="row space"><span class="muted-text">尝试次数</span><strong>{{ attempts }} 次</strong></div>
          <div class="row space" style="margin-top: 10px">
            <span class="muted-text">进度</span>
            <strong>{{ Math.min(idx + (last || finished ? 1 : 0), store.speakPhrases.length) }} / {{ store.speakPhrases.length }}</strong>
          </div>
          <div v-if="scores.length" class="row space" style="margin-top: 10px">
            <span class="muted-text">最近得分</span>
            <strong>{{ scores[scores.length - 1] }}</strong>
          </div>
        </div>
      </div>
    </template>
  </AppShell>
</template>

<style scoped>
.speak-card {
  background: #fff;
  border: 1px solid var(--border, #e6edf8);
  border-radius: var(--radius, 20px);
  box-shadow: var(--shadow, 0 10px 28px rgba(31, 42, 68, 0.06));
  padding: 22px 22px 20px;
  min-height: 520px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.speak-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}
.speak-head h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 850;
  color: #1f2a44;
}
.speak-head p {
  margin: 6px 0 0;
  font-size: 13px;
  color: #6b7c99;
}
.phrase-card {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  padding: 18px 18px;
  border-radius: 18px;
  background: linear-gradient(180deg, #eef5ff, #e7f0ff);
  border: 1px solid #d6e6ff;
}
.phrase-text {
  font-size: clamp(26px, 3vw, 34px);
  font-weight: 850;
  color: #1f2a44;
  letter-spacing: -0.02em;
  line-height: 1.2;
}
.action-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  gap: 8px;
  padding: 12px 0 8px;
}
.consent {
  margin: 0;
  font-size: 12px;
  color: #8a97ad;
  text-align: center;
}
.result-panel {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 18px;
  border-radius: 16px;
  background: #f5f8ff;
  border: 1px solid #e2ebff;
}
.result-main {
  min-width: 0;
}
.stars {
  color: #f5a623;
  letter-spacing: 2px;
  font-size: 18px;
}
.score {
  margin-top: 2px;
  font-size: 28px;
  font-weight: 850;
  color: #3478f6;
  line-height: 1.1;
}
.feedback {
  margin: 6px 0 4px;
  font-weight: 750;
  color: #1f2a44;
}
.meta {
  margin: 2px 0;
  font-size: 12px;
  color: #6b7c99;
}
.result-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  flex-shrink: 0;
}
.done-panel {
  margin-top: auto;
  padding: 28px;
  text-align: center;
  border-radius: 16px;
  background: #f5f8ff;
  font-weight: 750;
  color: #1f2a44;
}
@media (max-width: 720px) {
  .phrase-card {
    flex-direction: column;
    align-items: stretch;
  }
  .result-panel {
    flex-direction: column;
    align-items: stretch;
  }
  .result-actions .button {
    flex: 1;
  }
}
</style>
