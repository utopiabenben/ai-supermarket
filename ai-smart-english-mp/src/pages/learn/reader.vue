<template>
  <view class="page">
    <!-- 选书 -->
    <view v-if="!book" class="list">
      <text class="chip">绘本阅读</text>
      <text class="h1">今天读哪个故事？</text>
      <view class="cards">
        <view v-for="b in BOOKS" :key="b.contentId" class="book-card" @click="open(b)">
          <text class="cover">{{ b.coverEmoji }}</text>
          <view class="info">
            <text class="t">{{ b.title }}</text>
            <text class="s">{{ b.subtitle }}</text>
          </view>
          <text class="go">→</text>
        </view>
      </view>
    </view>

    <!-- 阅读 -->
    <view v-else class="read">
      <view class="top">
        <text class="chip">{{ book.title }} · 第 {{ pageIdx + 1 }} / {{ book.pages.length }} 页</text>
        <button class="back" @click="book = null">换一本</button>
      </view>

      <view class="scene" :style="{ background: scene.sky.join(',') ? `linear-gradient(180deg, ${scene.sky[0]}, ${scene.sky[1]})` : '' }">
        <view v-if="scene.sun" class="deco sun">☀️</view>
        <view v-if="scene.stars" class="deco stars">✨</view>
        <view class="ground" :style="{ background: scene.ground }">
          <text
            v-for="(pr, i) in scene.props"
            :key="i"
            class="prop"
            :style="{ left: pr.x + '%', top: pr.y + '%', fontSize: pr.size + 'rpx' }"
            >{{ pr.value }}</text
          >
        </view>
      </view>

      <view class="card text-card" @click="playPage">
        <text class="en">{{ activePage!.text }}</text>
        <text class="cn">{{ activePage!.cnHint }}</text>
        <view v-if="activePage!.hotspotWords && activePage!.hotspotWords.length" class="words">
          <text class="lbl">重点词：</text>
          <text
            v-for="w in activePage!.hotspotWords"
            :key="w"
            class="w"
            @click.stop="playWord(w)"
            >{{ w }}</text
          >
        </view>
        <button class="btn-ghost listen-btn" :loading="audioLoading" @click.stop="playPage">
          {{ audioLoading ? '加载中…' : '🔊 听本页' }}
        </button>
        <text v-if="audioErr" class="audio-err">{{ audioErr }}</text>
      </view>

      <view class="nav">
        <button class="btn-ghost" :disabled="pageIdx === 0" @click="prev">← 上一页</button>
        <button v-if="pageIdx < activeBook.pages.length - 1" class="btn-primary" @click="nextPage">下一页 →</button>
        <button v-else class="btn-primary" @click="toQuiz">读完啦 →</button>
      </view>
    </view>

    <!-- 小测 -->
    <view v-if="stage === 'quiz'" class="card quiz">
      <text class="q">{{ activeBook.quiz.prompt }}</text>
      <view class="opts">
        <view
          v-for="(o, i) in activeBook.quiz.options"
          :key="i"
          class="opt"
          :class="{ ok: answered && i === activeBook.quiz.correctIndex, no: answered && pickedIdx === i && i !== activeBook.quiz.correctIndex }"
          @click="pick(i)"
        >
          {{ o }}
        </view>
      </view>
      <view class="actions">
        <button class="btn-ghost" @click="backRead">再读一遍</button>
        <button v-if="answered" class="btn-primary" @click="finishBook">完成 ✨</button>
      </view>
    </view>

    <view v-if="stage === 'done'" class="card done-card">
      <text class="big-emo">🏆</text>
      <text class="h1">读完《{{ activeBook.title }}》啦</text>
      <text class="sub">又记住一个新故事！</text>
      <button class="btn-primary" @click="reset">读下一本</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { onHide, onShow, onUnload } from '@dcloudio/uni-app'
import { BOOKS, type Book } from '@/data/learning'
import { speakEnglish, stopSpeakEnglish } from '@/services/tts-audio'
import { ensureAccess } from '@/utils/guard'
import { useLearningStore } from '@/stores/learning'

const learning = useLearningStore()

const book = ref<Book | null>(null)
const pageIdx = ref(0)
const stage = ref<'read' | 'quiz' | 'done'>('read')
const pickedIdx = ref<number | null>(null)
const answered = ref(false)
const audioLoading = ref(false)
const audioErr = ref('')

const activeBook = computed(() => book.value as Book)
const page = computed(() => (book.value ? book.value.pages[pageIdx.value] : null))
const activePage = computed(() => page.value as NonNullable<typeof page.value>)
const scene = computed(() => activePage.value?.scene || { sky: ['#fff', '#fff'], ground: '#fff', props: [] })

onShow(async () => {
  await ensureAccess('/pages/learn/reader')
})
onHide(() => stopSpeakEnglish())
onUnload(() => stopSpeakEnglish())

watch(pageIdx, () => {
  if (book.value && stage.value === 'read') void playPage()
})

function open(b: Book) {
  book.value = b
  pageIdx.value = 0
  stage.value = 'read'
  pickedIdx.value = null
  answered.value = false
  void playPage()
}

async function playPage() {
  const t = activePage.value?.text
  if (!t) return
  audioErr.value = ''
  audioLoading.value = true
  try {
    await speakEnglish(t)
  } catch (e) {
    audioErr.value = e instanceof Error ? e.message : '播放失败'
  } finally {
    audioLoading.value = false
  }
}

async function playWord(w: string) {
  audioErr.value = ''
  try {
    await speakEnglish(w)
  } catch (e) {
    audioErr.value = e instanceof Error ? e.message : '播放失败'
  }
}

function prev() {
  if (pageIdx.value > 0) pageIdx.value -= 1
}

function nextPage() {
  pageIdx.value += 1
}

function toQuiz() {
  stopSpeakEnglish()
  stage.value = 'quiz'
  pickedIdx.value = null
  answered.value = false
}

function pick(i: number) {
  if (answered.value) return
  pickedIdx.value = i
  answered.value = true
}

function backRead() {
  stage.value = 'read'
}

function finishBook() {
  const pass = pickedIdx.value === activeBook.value.quiz.correctIndex
  learning.completeByRoute('reader', {
    pass,
    score: pass ? 1 : 0,
    questionId: activeBook.value.quiz.questionId,
    rawAnswer: pickedIdx.value,
    evaluationSource: 'rule',
  })
  stage.value = 'done'
}

function reset() {
  book.value = null
  stage.value = 'read'
}
</script>

<style scoped>
.list {
  display: flex;
  flex-direction: column;
}
.cards {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  margin-top: 28rpx;
}
.book-card {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 24rpx;
  border-radius: 28rpx;
  background: #fff;
  border: 3rpx solid var(--c-border);
  box-shadow: 0 8rpx 0 rgba(47, 99, 180, 0.12);
}
.cover {
  font-size: 72rpx;
  line-height: 1;
}
.info {
  flex: 1;
  min-width: 0;
}
.info .t {
  display: block;
  font-size: 32rpx;
  font-weight: 800;
  color: var(--c-navy);
}
.info .s {
  display: block;
  font-size: 24rpx;
  color: var(--c-muted);
}
.go {
  font-size: 36rpx;
  font-weight: 800;
}
.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16rpx;
}
.back {
  font-size: 24rpx;
  color: var(--c-muted);
}
.scene {
  position: relative;
  height: 420rpx;
  border-radius: 28rpx;
  overflow: hidden;
  border: 3rpx solid var(--c-border);
}
.deco {
  position: absolute;
  font-size: 64rpx;
}
.sun {
  top: 20rpx;
  right: 24rpx;
}
.stars {
  top: 20rpx;
  left: 24rpx;
}
.ground {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 140rpx;
}
.prop {
  position: absolute;
  transform: translate(-50%, -50%);
  line-height: 1;
}
.text-card {
  margin-top: 20rpx;
  padding: 28rpx;
}
.listen-btn {
  margin-top: 16rpx;
  width: 100%;
}
.audio-err {
  display: block;
  margin-top: 8rpx;
  font-size: 22rpx;
  color: var(--c-error);
  font-weight: 700;
}
.en {
  display: block;
  font-size: 40rpx;
  font-weight: 800;
  color: var(--c-navy);
}
.cn {
  display: block;
  margin-top: 8rpx;
  font-size: 26rpx;
  color: var(--c-muted);
}
.words {
  margin-top: 16rpx;
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
  align-items: center;
}
.lbl {
  font-size: 24rpx;
  color: var(--c-muted);
}
.w {
  padding: 6rpx 18rpx;
  border-radius: 999rpx;
  background: #fff6d6;
  border: 2rpx solid #e6b800;
  font-size: 24rpx;
  font-weight: 800;
  color: var(--c-navy);
}
.nav {
  display: flex;
  gap: 16rpx;
  margin-top: 20rpx;
}
.nav button {
  flex: 1;
}
.quiz {
  margin-top: 20rpx;
  padding: 28rpx;
}
.q {
  display: block;
  font-size: 30rpx;
  font-weight: 800;
  color: var(--c-navy);
}
.opts {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
  margin: 20rpx 0;
}
.opt {
  padding: 18rpx;
  border-radius: 18rpx;
  background: #f3f7ff;
  border: 3rpx solid var(--c-border);
  font-size: 28rpx;
  font-weight: 700;
}
.opt.ok {
  background: #e6fff0;
  border-color: #6fdfad;
}
.opt.no {
  background: #ffecec;
  border-color: #ff9a9a;
}
.actions {
  display: flex;
  gap: 14rpx;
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
</style>
