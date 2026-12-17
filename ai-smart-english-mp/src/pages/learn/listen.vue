<template>
  <view class="page">
    <text class="chip">听力练习</text>
    <text class="h1">{{ lesson.title }}</text>
    <text class="sub">先听示范，再一句一句读，读完回答小问题</text>

    <view v-if="stage === 'learn'" class="card">
      <view class="lines">
        <view
          v-for="(line, i) in lesson.lines"
          :key="i"
          class="line"
          :class="{ on: i === lineIdx }"
          @click="playLine(i)"
        >
          <text class="no">{{ i + 1 }}</text>
          <view class="txt">
            <text class="en">{{ line.text }}</text>
            <text class="cn">{{ line.hint }}</text>
          </view>
          <text class="spk">🔊</text>
        </view>
      </view>
      <text v-if="audioErr" class="audio-err">{{ audioErr }}</text>
      <button class="btn-ghost full" :loading="audioLoading" @click="replayCurrent">
        {{ audioLoading ? '加载示范…' : '再听这一句' }}
      </button>
      <button class="btn-primary full next" @click="nextLine">
        {{ lineIdx < lesson.lines.length - 1 ? '下一句 →' : '去回答小问题 →' }}
      </button>
    </view>

    <view v-else-if="stage === 'quiz'" class="card">
      <text class="q">{{ lesson.check.prompt }}</text>
      <view class="opts">
        <view
          v-for="o in lesson.check.options"
          :key="o.id"
          class="opt"
          :class="{ ok: answered && o.id === lesson.check.correctId, no: answered && picked === o.id && o.id !== lesson.check.correctId }"
          @click="pick(o.id)"
        >
          <text class="emo">{{ o.imageEmoji }}</text>
          <text>{{ o.label }}</text>
        </view>
      </view>
      <text v-if="answered" class="msg" :class="{ good: picked === lesson.check.correctId }">
        {{ picked === lesson.check.correctId ? '答对啦！🎉' : '再听一遍试试～' }}
      </text>
      <view v-if="answered" class="actions">
        <button class="btn-ghost" @click="back">重新读一遍</button>
        <button v-if="picked === lesson.check.correctId" class="btn-primary" @click="done">完成 ✨</button>
      </view>
    </view>

    <view v-if="stage === 'done'" class="card done-card">
      <text class="big-emo">🏆</text>
      <text class="h1">学完一课啦</text>
      <text class="sub">{{ lesson.title }}</text>
      <view class="picks">
        <button
          v-for="l in levelLessons"
          :key="l.contentId"
          :class="{ act: l.contentId === lesson.contentId }"
          @click="choose(l)"
        >
          <text class="n">{{ l.title }}</text>
        </button>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { onHide, onLoad, onShow, onUnload } from '@dcloudio/uni-app'
import {
  LISTEN_LESSONS,
  listenLessonByContentId,
  listenLessonsForLevel,
  type ListenLesson,
} from '@/data/learning'
import { speakEnglish, stopSpeakEnglish } from '@/services/tts-audio'
import { ensureAccess } from '@/utils/guard'
import { useLearningStore } from '@/stores/learning'

const learning = useLearningStore()

const stage = ref<'learn' | 'quiz' | 'done'>('learn')
const lineIdx = ref(0)
const lesson = ref<ListenLesson>(
  listenLessonsForLevel(learning.goal.currentLevel)[0] || LISTEN_LESSONS[0],
)
const picked = ref<string | null>(null)
const answered = ref(false)
const audioLoading = ref(false)
const audioErr = ref('')
const levelLessons = computed(() => listenLessonsForLevel(learning.goal.currentLevel))

onLoad((query) => {
  const contentId = typeof query?.contentId === 'string' ? decodeURIComponent(query.contentId) : ''
  const byId = contentId ? listenLessonByContentId(contentId) : null
  const fallback = listenLessonsForLevel(learning.goal.currentLevel)[0]
  if (byId || fallback) {
    lesson.value = byId || fallback
    stage.value = 'learn'
    lineIdx.value = 0
    picked.value = null
    answered.value = false
  }
})

onShow(async () => {
  await ensureAccess('/pages/learn/listen')
  if (stage.value === 'learn') void playLine(lineIdx.value)
})

onHide(() => stopSpeakEnglish())
onUnload(() => stopSpeakEnglish())

watch(lineIdx, (i) => {
  if (stage.value === 'learn') void playLine(i)
})

function choose(l: ListenLesson) {
  lesson.value = l
  lineIdx.value = 0
  picked.value = null
  answered.value = false
  stage.value = 'learn'
  void playLine(0)
}

async function playLine(i: number) {
  const line = lesson.value.lines[i]
  if (!line) return
  lineIdx.value = i
  audioErr.value = ''
  audioLoading.value = true
  try {
    await speakEnglish(line.text)
  } catch (e) {
    audioErr.value = e instanceof Error ? e.message : '播放失败'
  } finally {
    audioLoading.value = false
  }
}

function replayCurrent() {
  void playLine(lineIdx.value)
}

function nextLine() {
  if (lineIdx.value < lesson.value.lines.length - 1) {
    lineIdx.value += 1
    return
  }
  stopSpeakEnglish()
  stage.value = 'quiz'
  picked.value = null
  answered.value = false
}

function pick(id: string) {
  if (answered.value) return
  picked.value = id
  answered.value = true
}

function back() {
  stage.value = 'learn'
  lineIdx.value = 0
  void playLine(0)
}

function done() {
  const pass = picked.value === lesson.value.check.correctId
  learning.completeByRoute('listen', {
    pass,
    score: pass ? 1 : 0,
    questionId: lesson.value.check.questionId,
    rawAnswer: picked.value,
    evaluationSource: 'rule',
  })
  stage.value = 'done'
}
</script>

<style scoped>
.q {
  display: block;
  font-size: 32rpx;
  font-weight: 800;
  color: var(--c-navy);
}
.lines {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-bottom: 20rpx;
}
.line {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 20rpx;
  border-radius: 20rpx;
  background: #f3f7ff;
  border: 3rpx solid var(--c-border);
}
.line.on {
  background: #fff6d6;
  border-color: #e6b800;
}
.no {
  width: 44rpx;
  height: 44rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  font-weight: 800;
  color: #fff;
  background: var(--c-navy);
  flex-shrink: 0;
}
.txt {
  flex: 1;
  min-width: 0;
}
.txt .en {
  display: block;
  font-size: 32rpx;
  font-weight: 800;
  color: var(--c-navy);
}
.txt .cn {
  display: block;
  font-size: 24rpx;
  color: var(--c-muted);
}
.spk {
  font-size: 28rpx;
}
.audio-err {
  display: block;
  margin-bottom: 12rpx;
  font-size: 22rpx;
  color: var(--c-error);
  font-weight: 700;
}
.full {
  width: 100%;
}
.next {
  margin-top: 12rpx;
}
.opts {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin: 24rpx 0;
}
.opt {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 20rpx;
  border-radius: 20rpx;
  background: #f3f7ff;
  border: 3rpx solid var(--c-border);
  font-size: 28rpx;
  font-weight: 700;
}
.opt .emo {
  font-size: 44rpx;
}
.opt.ok {
  background: #e6fff0;
  border-color: #6fdfad;
}
.opt.no {
  background: #ffecec;
  border-color: #ff9a9a;
}
.msg {
  display: block;
  text-align: center;
  font-size: 28rpx;
  font-weight: 700;
  color: var(--c-error);
}
.msg.good {
  color: #0b5a3a;
}
.actions {
  display: flex;
  gap: 16rpx;
  margin-top: 24rpx;
}
.actions button {
  flex: 1;
}
.done-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40rpx 24rpx;
  text-align: center;
}
.big-emo {
  font-size: 96rpx;
}
.picks {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  width: 100%;
  margin-top: 24rpx;
}
.picks button {
  padding: 20rpx;
  border-radius: 20rpx;
  background: #f3f7ff;
  border: 3rpx solid var(--c-border);
  font-size: 28rpx;
  font-weight: 700;
  color: var(--c-navy);
}
.picks button.act {
  background: #fff6d6;
  border-color: #e6b800;
}
</style>
