<template>
  <view class="page">
    <text class="hello">英语测评</text>
    <text class="h1">能力测评 · {{ levelId }}</text>
    <text class="sub">了解学生英语水平，并生成一周任务</text>

    <view v-if="!done" class="card">
      <text class="progress">第 {{ idx + 1 }} / {{ items.length }} 题</text>
      <view class="q-row">
        <text class="q">{{ current?.prompt }}</text>
        <button class="btn-ghost hear" :loading="ttsLoading" @click="playPrompt">🔊</button>
      </view>
      <text v-if="ttsErr" class="tts-err">{{ ttsErr }}</text>
      <view class="opts">
        <view
          v-for="o in current?.options || []"
          :key="o.id"
          class="opt"
          :class="{ on: answers[current.questionId] === o.id }"
          @click="pick(o.id)"
        >
          {{ o.label }}
        </view>
      </view>
      <button class="btn-primary full" :disabled="!answers[current?.questionId || '']" @click="next">
        {{ idx < items.length - 1 ? '下一题' : '提交' }}
      </button>
    </view>

    <view v-else class="card done-card">
      <text class="big-emo">✅</text>
      <text class="h1">{{ result?.score }} / {{ result?.maxScore }} 分</text>
      <text class="sub">{{ result?.note }}</text>
      <button class="btn-primary" @click="goWeek">查看本周任务</button>
      <button class="btn-ghost" @click="goHome">回首页</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { onHide, onShow, onUnload } from '@dcloudio/uni-app'
import { speakEnglish, stopSpeakEnglish } from '@/services/tts-audio'
import { ensureAccess } from '@/utils/guard'
import { useLearningStore } from '@/stores/learning'

const learning = useLearningStore()
const idx = ref(0)
const done = ref(false)
const answers = reactive<Record<string, string>>({})
const result = ref(learning.assessment)
const ttsLoading = ref(false)
const ttsErr = ref('')

const items = computed(() => learning.assessmentItems)
const current = computed(() => items.value[idx.value])
const levelId = computed(() => learning.goal.currentLevel)

onShow(async () => {
  await ensureAccess('/pages/learn/assessment')
})
onHide(() => stopSpeakEnglish())
onUnload(() => stopSpeakEnglish())

async function playPrompt() {
  const prompt = current.value?.prompt
  if (!prompt) return
  ttsErr.value = ''
  ttsLoading.value = true
  try {
    // Prefer English keyword snippets inside Chinese prompts when present
    const en = prompt.match(/[A-Za-z][A-Za-z\s'.!?,-]{1,80}/)?.[0]?.trim()
    await speakEnglish(en || prompt, { lang: en ? 'en' : 'zh' })
  } catch (e) {
    ttsErr.value = e instanceof Error ? e.message : '播放失败'
  } finally {
    ttsLoading.value = false
  }
}

function pick(id: string) {
  if (!current.value) return
  answers[current.value.questionId] = id
}

function next() {
  if (!current.value || !answers[current.value.questionId]) return
  if (idx.value < items.value.length - 1) {
    idx.value += 1
    void playPrompt()
    return
  }
  stopSpeakEnglish()
  result.value = learning.submitAssessment({ ...answers })
  done.value = true
}

function goWeek() {
  uni.redirectTo({ url: '/pages/learn/week-plan' })
}

function goHome() {
  uni.reLaunch({ url: '/pages/home/home' })
}
</script>

<style scoped>
.hello {
  display: block;
  color: #347da6;
  font-weight: 600;
  font-size: 26rpx;
  margin-bottom: 6rpx;
}
.progress {
  display: block;
  margin-bottom: 12rpx;
  font-size: 24rpx;
  font-weight: 800;
  color: #347da6;
}
.q-row {
  display: flex;
  align-items: flex-start;
  gap: 12rpx;
  margin-bottom: 16rpx;
}
.q {
  flex: 1;
  font-size: 36rpx;
  font-weight: 900;
  color: var(--c-ink);
}
.hear {
  width: 88rpx;
  padding: 0;
  flex-shrink: 0;
}
.tts-err {
  display: block;
  margin-bottom: 16rpx;
  font-size: 22rpx;
  color: var(--c-error);
  font-weight: 700;
}
.opts {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-bottom: 28rpx;
}
.opt {
  padding: 26rpx 24rpx;
  border-radius: 28rpx;
  border: 4rpx solid var(--c-ink);
  background: #fff;
  font-size: 28rpx;
  font-weight: 700;
  color: var(--c-ink);
  box-shadow: 0 6rpx 0 rgba(43, 58, 85, 0.12);
}
.opt.on {
  background: #dff0ff;
  box-shadow: 0 4rpx 0 #2060d8;
  font-weight: 900;
}
.opt:active {
  transform: translateY(3rpx);
  box-shadow: 0 3rpx 0 rgba(43, 58, 85, 0.12);
}
.done-card {
  text-align: center;
}
.big-emo {
  display: block;
  font-size: 88rpx;
  margin-bottom: 12rpx;
}
.full {
  width: 100%;
}
.btn-ghost {
  margin-top: 16rpx;
}
</style>
