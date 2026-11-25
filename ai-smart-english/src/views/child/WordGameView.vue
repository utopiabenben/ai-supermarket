<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import AppShell from '@/components/AppShell.vue'
import { ingestH5pEvent } from '@/services/h5p/poc'
import { useLearningStore } from '@/stores/learning'

const store = useLearningStore()
const idx = ref(0)
const pickedWord = ref<string | null>(null)
const pickedPic = ref<string | null>(null)
const correctCount = ref(0)
const finished = ref(false)
const feedback = ref('')

watch(
  () => store.goal.currentLevel,
  () => {
    idx.value = 0
    pickedWord.value = null
    pickedPic.value = null
    correctCount.value = 0
    finished.value = false
    feedback.value = ''
  },
)

const current = computed(() => store.wordPairs[idx.value])
const words = computed(() => store.wordPairs.slice(0, Math.min(3, store.wordPairs.length)))
const pics = computed(() => [...words.value].reverse())

function pickWord(id: string) {
  pickedWord.value = id
  tryMatch()
}
function pickPic(id: string) {
  pickedPic.value = id
  tryMatch()
}

function tryMatch() {
  if (!pickedWord.value || !pickedPic.value) return
  const ok = pickedWord.value === pickedPic.value
  ingestH5pEvent({
    contentId: `h5p_vocab_${store.goal.currentLevel}`,
    questionId: pickedWord.value,
    answer: pickedPic.value,
    correct: ok,
  })
  store.recordAttempt({
    activityId: store.activities.find((a) => a.routeName === 'word-game')?.activityId ?? 'vocab',
    levelId: store.goal.currentLevel,
    competencyId: 'vocab',
    contentId: `vocab_${store.goal.currentLevel}`,
    questionId: pickedWord.value,
    action: 'answer',
    rawAnswer: { word: pickedWord.value, pic: pickedPic.value },
    evaluationSource: 'rule',
    verifiedStatus: ok ? 'in_review' : 'needs_review',
    score: ok ? 1 : 0,
  })
  if (ok) {
    correctCount.value += 1
    feedback.value = '找对了！'
  } else {
    feedback.value = '再试试。'
    pickedWord.value = null
    pickedPic.value = null
  }
}

function next() {
  feedback.value = ''
  pickedWord.value = null
  pickedPic.value = null
  if (idx.value < store.wordPairs.length - 1) {
    idx.value += 1
    return
  }
  const activityId =
    store.activities.find((a) => a.routeName === 'word-game' && a.status === 'in_progress')?.activityId ??
    store.activities.find((a) => a.routeName === 'word-game')?.activityId
  const pass = correctCount.value >= Math.ceil(store.wordPairs.length * 0.5)
  if (activityId) {
    store.completeActivity(activityId, {
      pass,
      score: correctCount.value,
      rawAnswer: { correctCount: correctCount.value },
    })
  }
  finished.value = true
  feedback.value = pass ? '本轮完成，掌握仍待家长复核。' : '正确率不足，已安排次日巩固。'
}
</script>

<template>
  <AppShell
    mode="child"
    active="game"
    title="单词小游戏"
    :subtitle="`${store.goal.currentLevel} · ${store.currentLevelMeta?.weekTheme || ''}`"
    chip="词汇识别"
  >
    <section v-if="!finished" class="card" style="min-height: 560px">
      <div class="row space">
        <div class="card-title">🧩 单词连连看</div>
        <span class="tag orange">第 {{ idx + 1 }} / {{ store.wordPairs.length }}</span>
      </div>
      <p class="tiny-note">当前目标词：<b>{{ current?.word }}</b>（{{ current?.meaning }}）</p>
      <div class="word-game" style="position: relative; margin-top: 18px">
        <div class="word-list">
          <button
            v-for="w in words"
            :key="w.id"
            type="button"
            class="word-card"
            :class="{ selected: pickedWord === w.id }"
            @click="pickWord(w.id)"
          >
            {{ w.word }}
          </button>
        </div>
        <div class="pic-list">
          <button
            v-for="p in pics"
            :key="p.id"
            type="button"
            class="pic-card"
            :class="{ selected: pickedPic === p.id }"
            @click="pickPic(p.id)"
          >
            {{ p.emoji }}
          </button>
        </div>
      </div>
      <div class="row space" style="margin-top: 28px">
        <span class="tag green">已完成 {{ correctCount }} 组</span>
        <button class="button" type="button" @click="next">
          {{ idx < store.wordPairs.length - 1 ? '下一组 →' : '结束 →' }}
        </button>
      </div>
      <div v-if="feedback" class="feedback-box" style="margin-top: 14px">{{ feedback }}</div>
    </section>
    <section v-else class="card">
      <div class="card-title">⭐ 练习结束</div>
      <div class="feedback-box" style="margin-top: 12px">{{ feedback }}</div>
    </section>
  </AppShell>
</template>
