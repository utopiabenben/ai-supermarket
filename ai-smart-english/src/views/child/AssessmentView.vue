<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { assessmentMetaForLevel } from '@/assessment/bank'
import AppShell from '@/components/AppShell.vue'
import AudioButton from '@/components/AudioButton.vue'
import { useLearningStore } from '@/stores/learning'

const store = useLearningStore()
const idx = ref(0)
const selected = ref<string>()
const answered = ref<Record<string, string>>({})
const done = ref(false)
const hint = ref('')

const item = computed(() => store.assessmentItems[idx.value])
const total = computed(() => store.assessmentItems.length)
const canGoNext = computed(() => Boolean(selected.value))
const meta = computed(() => assessmentMetaForLevel(store.goal.currentLevel))

watch(
  () => store.goal.currentLevel,
  () => {
    idx.value = 0
    selected.value = undefined
    answered.value = {}
    done.value = false
    hint.value = ''
  },
)

function select(id: string) {
  selected.value = id
  hint.value = ''
}

function goNext(answer: string) {
  if (!item.value) return
  answered.value = { ...answered.value, [item.value.questionId]: answer }
  selected.value = undefined
  hint.value = ''
  if (idx.value < total.value - 1) {
    idx.value += 1
    return
  }
  store.submitAssessment({ ...answered.value })
  done.value = true
}

function confirm() {
  if (!selected.value) {
    hint.value = '先点选上面的一个答案，再点下一关'
    return
  }
  goNext(selected.value)
}

function skip() {
  goNext('')
}

function restart() {
  idx.value = 0
  selected.value = undefined
  answered.value = {}
  done.value = false
  hint.value = ''
  store.assessment = null
}
</script>

<template>
  <AppShell
    mode="child"
    active="assessment"
    title="能力测评大冒险"
    :subtitle="`听一听、点一点！主题：${meta.themes.slice(0, 2).join(' / ') || store.goal.currentLevel}`"
    :chip="`闯关 ${total} 题`"
  >
    <section v-if="!done && item" class="card assess-card cartoon-pop">
      <div class="row space">
        <div class="card-title">🎮 {{ item.group }}</div>
        <span class="tag green">第{{ idx + 1 }}关 / 共{{ total }}关</span>
      </div>
      <div class="quiz-steps">
        <span
          v-for="n in total"
          :key="n"
          class="quiz-step"
          :class="{ done: n - 1 < idx, active: n - 1 === idx }"
        >
          {{ n - 1 < idx ? '✓' : n }}
        </span>
      </div>
      <div class="quiz-stem">
        <AudioButton :text-hint="item.audioHint" label="播放" />
        <div>{{ item.prompt }}</div>
      </div>
      <p class="tiny-note" style="text-align: center">点「播放」听一听，再点选答案。可以让家长陪你一起。</p>
      <div class="animal-grid">
        <button
          v-for="opt in item.options"
          :key="opt.id"
          type="button"
          class="animal-choice"
          :class="{ chosen: selected === opt.id }"
          @click="select(opt.id)"
        >
          <div class="emoji">{{ opt.imageEmoji }}</div>
          <div class="en">{{ opt.label }}</div>
        </button>
      </div>
      <p v-if="hint" class="pick-hint">{{ hint }}</p>
      <div class="quiz-bottom">
        <button class="button secondary" type="button" @click="skip">跳过此题</button>
        <button
          class="button"
          type="button"
          :class="{ ready: canGoNext }"
          :aria-disabled="!canGoNext"
          @click="confirm"
        >
          下一关 →
        </button>
      </div>
    </section>

    <section v-else-if="store.assessment || done" class="card">
      <div class="card-title">🏅 初筛结果</div>
      <p style="font-size: 22px; font-weight: 800">
        {{ store.assessment?.score ?? 0 }} / {{ store.assessment?.maxScore ?? total }} 分 · 建议从
        {{ store.assessment?.suggestedLevel || store.goal.currentLevel }} 活动开始
      </p>
      <p class="tiny-note">{{ store.assessment?.note || '初筛仅用于安排活动建议。' }}</p>
      <div class="quiz-bottom">
        <button class="button secondary" type="button" @click="restart">再测一次</button>
      </div>
    </section>

    <template #aside>
      <div class="stack">
        <section class="card">
          <div class="card-title">🏅 轻松闯关</div>
          <div style="text-align: center">
            <img src="/assets/mascot.svg" alt="" style="width: 190px; max-height: 165px; object-fit: contain" />
          </div>
          <div class="feedback-box">大胆听一听，做错也没关系，可以再试一次。</div>
        </section>
        <section class="card">
          <div class="card-title">⭐ 闯关奖励</div>
          <div class="reward-star" style="text-align: center; margin: 12px 0">
            {{ '★'.repeat(Math.min(store.assessment?.score || idx, 5)) }}{{ '☆'.repeat(Math.max(0, 5 - (store.assessment?.score || idx))) }}
          </div>
          <p class="tiny-note">
            题库对齐开源主题表 + Storybooks（CC BY）同主题自编；非沪教牛津原题。测后给建议等级，正式定级需家长复核。
          </p>
        </section>
      </div>
    </template>
  </AppShell>
</template>

<style scoped>
.assess-card {
  min-height: 560px;
  background: linear-gradient(180deg, #fff, #f7fbff) !important;
}
.emoji {
  font-size: 72px;
  line-height: 1.15;
  filter: drop-shadow(0 6px 0 rgba(0, 0, 0, 0.06));
}
.animal-choice.chosen {
  border-color: #2f7cf6 !important;
  background: #eaf3ff !important;
  box-shadow: 0 8px 0 #9ec0f5 !important;
}
.pick-hint {
  margin: 14px 0 0;
  text-align: center;
  color: #c2410c;
  font-weight: 750;
  font-size: 14px;
}
.button:not(.ready):not(.secondary) {
  opacity: 0.55;
}
.button.ready {
  opacity: 1;
}
</style>
