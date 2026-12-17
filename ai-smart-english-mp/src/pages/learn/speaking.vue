<template>
  <view class="page">
    <text class="chip">口语练习</text>
    <text class="h1">读出第 {{ idx + 1 }} / {{ bank.length }} 句</text>
    <text class="sub">先听示范，再录音评测；也可以听读参与</text>

    <view class="card">
      <view class="phrase">
        <text class="en">{{ bank[idx] }}</text>
        <text class="no">{{ idx + 1 }} / {{ bank.length }}</text>
      </view>

      <view class="demo-row">
        <button class="btn-primary demo" :loading="demoLoading" @click="playDemo">
          {{ demoPlaying ? '⏹ 停止示范' : '🔊 听示范' }}
        </button>
        <button class="btn-ghost demo" @click="listenParticipate">🎧 听读参与</button>
      </view>
      <text v-if="demoErr" class="demo-err">{{ demoErr }}</text>

      <view class="rec">
        <button
          class="mic"
          :class="{ on: recording, err: recErr }"
          @click="toggleRecord"
        >
          {{ recording ? '⏹ 停止' : recErr ? '重录' : '🎤 录音' }}
        </button>
        <text class="hint">{{ recHint }}</text>
      </view>

      <view v-if="recorded && !recErr" class="play">
        <button class="btn-ghost" @click="playRecord">▶ 听我的录音</button>
        <button class="btn-primary assess" :loading="assessing" @click="runAssess">提交评测</button>
      </view>

      <view v-if="assessMsg" class="assess-box">
        <text class="assess-msg">{{ assessMsg }}</text>
        <view v-if="lastStars != null" class="stars">
          <text v-for="i in 3" :key="i" class="star">{{ i <= (lastStars || 0) ? '⭐' : '☆' }}</text>
        </view>
        <text v-if="lastTranscript" class="heard">听到：{{ lastTranscript }}</text>
        <text v-if="lastMissed.length" class="missed">再练：{{ lastMissed.join(', ') }}</text>
      </view>

      <view class="check">
        <text class="lbl">或自评反馈：</text>
        <view class="btns">
          <button class="thumb up" :class="{ act: checked === 1 }" @click="check(1)">👍 读得很好</button>
          <button class="thumb" :class="{ act: checked === 0 }" @click="check(0)">🔁 再练一次</button>
        </view>
      </view>

      <button class="btn-primary full" :disabled="checked === null && lastPass === null" @click="next">
        下一句 →
      </button>
    </view>

    <view v-if="finished" class="card done-card">
      <text class="big-emo">🎤</text>
      <text class="h1">今天读满 {{ bank.length }} 句啦</text>
      <text class="sub">结果已写入学习进度，可请家长复核</text>
      <button class="btn-primary" @click="restart">再来一遍</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onHide, onShow, onUnload } from '@dcloudio/uni-app'
import { SPEAK_BANK } from '@/data/learning'
import { assessSpeech } from '@/services/speech'
import { speakEnglish, stopSpeakEnglish } from '@/services/tts-audio'
import { ensureAccess } from '@/utils/guard'
import { useLearningStore } from '@/stores/learning'

const learning = useLearningStore()
const bank = computed(() => SPEAK_BANK[learning.goal.currentLevel] || [])
const idx = ref(0)
const finished = ref(false)
const recording = ref(false)
const recorded = ref(false)
const recErr = ref(false)
const checked = ref<number | null>(null)
const assessing = ref(false)
const assessMsg = ref('')
const lastPass = ref<boolean | null>(null)
const lastScore = ref<number | undefined>(undefined)
const lastStars = ref<number | null>(null)
const lastTranscript = ref('')
const lastMissed = ref<string[]>([])
const demoLoading = ref(false)
const demoPlaying = ref(false)
const demoErr = ref('')
const evalSource = ref<'speech' | 'self' | 'listen'>('self')

let recorder: UniApp.RecorderManager | null = null
let recAudio: UniApp.InnerAudioContext | null = null
let recPath = ''
let recStartedAt = 0

const recHint = computed(() => {
  if (recErr.value) return '录音没成功，再点一次试试'
  if (recording.value) return '正在录音…读完后点停止'
  return '点麦克风开始'
})

function getRecorder() {
  if (!recorder) recorder = uni.getRecorderManager()
  return recorder
}

async function playDemo() {
  demoErr.value = ''
  if (demoPlaying.value) {
    stopSpeakEnglish()
    demoPlaying.value = false
    return
  }
  demoLoading.value = true
  try {
    await speakEnglish(bank.value[idx.value] || '', {
      onError: (m) => {
        demoErr.value = m
      },
    })
    demoPlaying.value = true
  } catch (e) {
    demoErr.value = e instanceof Error ? e.message : '示范播放失败'
  } finally {
    demoLoading.value = false
  }
}

async function listenParticipate() {
  assessing.value = true
  assessMsg.value = ''
  lastStars.value = null
  lastTranscript.value = ''
  lastMissed.value = []
  try {
    // Ensure they heard demo at least once this turn — play if needed
    if (!demoPlaying.value) {
      try {
        await speakEnglish(bank.value[idx.value] || '')
        demoPlaying.value = true
      } catch {
        /* still allow listen-only */
      }
    }
    const r = await assessSpeech('', bank.value[idx.value] || '', { listenOnly: true })
    if (r.degraded) {
      lastPass.value = true
      checked.value = 1
      assessMsg.value = '听读参与已记录（离线）'
      evalSource.value = 'listen'
      return
    }
    applyAssess(r, 'listen')
  } finally {
    assessing.value = false
  }
}

async function toggleRecord() {
  const r = getRecorder()
  if (recording.value) {
    r.stop()
    return
  }
  const { ensureRecordPermission } = await import('@/utils/privacy')
  const ok = await ensureRecordPermission('口语评测需要使用麦克风，请在设置中允许录音权限。')
  if (!ok) return

  stopSpeakEnglish()
  demoPlaying.value = false
  recErr.value = false
  recorded.value = false
  assessMsg.value = ''
  lastPass.value = null
  lastStars.value = null
  lastTranscript.value = ''
  lastMissed.value = []
  recording.value = true
  recStartedAt = Date.now()
  r.onStop((res) => {
    recording.value = false
    if (res && res.tempFilePath) {
      recPath = res.tempFilePath as string
      recorded.value = true
    } else {
      recErr.value = true
    }
  })
  r.onError(() => {
    recording.value = false
    recErr.value = true
  })
  try {
    r.start({ format: 'mp3', duration: 30000, sampleRate: 16000, numberOfChannels: 1 })
  } catch {
    recording.value = false
    recErr.value = true
  }
}

function playRecord() {
  if (!recPath) return
  stopSpeakEnglish()
  demoPlaying.value = false
  if (recAudio) {
    recAudio.destroy()
    recAudio = null
  }
  recAudio = uni.createInnerAudioContext()
  recAudio.src = recPath
  recAudio.play()
}

function applyAssess(r: Awaited<ReturnType<typeof assessSpeech>>, source: 'speech' | 'listen') {
  lastPass.value = r.pass ?? true
  lastScore.value = r.score
  lastStars.value = r.stars ?? null
  lastTranscript.value = r.transcript || ''
  lastMissed.value = r.missed || []
  checked.value = lastPass.value ? 1 : 0
  assessMsg.value = r.feedback || r.message || (lastPass.value ? '评测通过' : '建议再练')
  evalSource.value = source
}

async function runAssess() {
  if (!recPath) return
  assessing.value = true
  assessMsg.value = ''
  lastStars.value = null
  lastTranscript.value = ''
  lastMissed.value = []
  try {
    const durationSec = Math.max(0.5, (Date.now() - recStartedAt) / 1000)
    const r = await assessSpeech(recPath, bank.value[idx.value] || '', { durationSec })
    if (r.degraded) {
      assessMsg.value = r.message || '已降级自评'
      lastPass.value = null
      evalSource.value = 'self'
      return
    }
    applyAssess(r, 'speech')
  } finally {
    assessing.value = false
  }
}

function check(v: number) {
  checked.value = v
  lastPass.value = v === 1
  assessMsg.value = v === 1 ? '自评：通过' : '自评：再练'
  evalSource.value = 'self'
  lastStars.value = v === 1 ? 2 : 0
}

function next() {
  const pass = lastPass.value ?? checked.value === 1
  if (idx.value >= bank.value.length - 1) {
    learning.completeByRoute('speaking', {
      pass,
      score: lastScore.value,
      evaluationSource: evalSource.value === 'listen' ? 'self' : evalSource.value,
      rawAnswer: { mode: evalSource.value, transcript: lastTranscript.value },
    })
    finished.value = true
  } else {
    idx.value += 1
  }
  resetTurn()
}

function resetTurn() {
  checked.value = null
  recorded.value = false
  recErr.value = false
  assessMsg.value = ''
  lastPass.value = null
  lastScore.value = undefined
  lastStars.value = null
  lastTranscript.value = ''
  lastMissed.value = []
  demoPlaying.value = false
  demoErr.value = ''
  stopSpeakEnglish()
  if (recAudio) {
    recAudio.destroy()
    recAudio = null
  }
}

function restart() {
  idx.value = 0
  finished.value = false
  resetTurn()
}

onShow(async () => {
  await ensureAccess('/pages/learn/speaking')
})

onHide(() => {
  stopSpeakEnglish()
  demoPlaying.value = false
})

onUnload(() => {
  stopSpeakEnglish()
  if (recAudio) {
    recAudio.destroy()
    recAudio = null
  }
})
</script>

<style scoped>
.card {
  padding: 32rpx 28rpx;
}
.phrase {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 20rpx;
}
.en {
  flex: 1;
  font-size: 40rpx;
  font-weight: 800;
  color: var(--c-navy);
}
.no {
  font-size: 24rpx;
  color: var(--c-muted);
}
.demo-row {
  display: flex;
  gap: 12rpx;
  margin-bottom: 12rpx;
}
.demo {
  flex: 1;
}
.demo-err {
  display: block;
  margin-bottom: 12rpx;
  font-size: 22rpx;
  color: var(--c-error);
  font-weight: 700;
}
.rec {
  text-align: center;
  margin-bottom: 20rpx;
}
.mic {
  width: 220rpx;
  height: 220rpx;
  border-radius: 999rpx;
  background: #ffe9e2;
  color: #b42318;
  font-size: 32rpx;
  font-weight: 800;
}
.mic.on {
  background: #ffd0c4;
}
.mic.err {
  background: #fff1f0;
}
.hint {
  display: block;
  margin-top: 12rpx;
  font-size: 24rpx;
  color: var(--c-muted);
}
.play {
  display: flex;
  gap: 12rpx;
  margin-bottom: 16rpx;
}
.assess {
  flex: 1;
}
.assess-box {
  margin-bottom: 16rpx;
  padding: 16rpx;
  border-radius: 20rpx;
  background: #e5f4ff;
}
.assess-msg {
  display: block;
  font-size: 26rpx;
  font-weight: 800;
  color: #1f6fad;
}
.stars {
  margin-top: 8rpx;
}
.star {
  font-size: 32rpx;
  margin-right: 4rpx;
}
.heard,
.missed {
  display: block;
  margin-top: 8rpx;
  font-size: 22rpx;
  font-weight: 700;
  color: var(--c-muted);
}
.missed {
  color: #b42318;
}
.check {
  margin: 16rpx 0 24rpx;
}
.lbl {
  display: block;
  margin-bottom: 12rpx;
  font-size: 26rpx;
  color: var(--c-muted);
}
.btns {
  display: flex;
  gap: 12rpx;
}
.thumb {
  flex: 1;
  font-size: 24rpx;
}
.thumb.act {
  border: 3rpx solid #3478f6;
}
.full {
  width: 100%;
}
.done-card {
  text-align: center;
  margin-top: 24rpx;
}
.big-emo {
  display: block;
  font-size: 72rpx;
}
</style>
