<template>
  <view class="page">
    <!-- 选书 -->
    <view v-if="!book" class="list">
      <text class="chip">绘本阅读</text>
      <text class="h1">今天读哪个故事？</text>
      <text class="sub">真图有声绘本 · {{ learning.goal.currentLevel }}</text>
      <view v-if="shelfLoading" class="empty">加载书架…</view>
      <view class="cards">
        <view v-for="b in shelf" :key="b.id" class="book-card" @click="open(b.id)">
          <image class="cover-img" :src="b.coverUrl" mode="aspectFill" />
          <view class="info">
            <text class="t">{{ b.title }}</text>
            <text class="s">{{ b.theme }} · {{ b.ageHint }}</text>
            <text class="s">{{ b.description }}</text>
          </view>
          <text class="go">→</text>
        </view>
      </view>
      <text class="credit">插画与朗读来自 Storybooks Canada（CC BY）</text>
    </view>

    <!-- 阅读 -->
    <view v-else-if="stage === 'read'" class="read">
      <view class="top">
        <text class="chip">{{ book.title }} · {{ pageIdx + 1 }}/{{ book.pages.length }}</text>
        <button class="back" @click="backShelf">换一本</button>
      </view>

      <view v-if="loading" class="empty">绘本加载中…</view>
      <view v-else-if="loadError" class="empty err">{{ loadError }}</view>
      <template v-else>
        <image
          class="page-art"
          :src="activePage.imageUrl"
          mode="aspectFit"
          :lazy-load="false"
        />
        <view class="card text-card">
          <text class="en">{{ activePage.text }}</text>
          <view v-if="activePage.hotspotWords.length" class="words">
            <text class="lbl">重点词：</text>
            <text
              v-for="w in activePage.hotspotWords"
              :key="w"
              class="w"
              @click.stop="playWord(w)"
            >{{ w }}</text>
          </view>
          <button class="btn-ghost listen-btn" :loading="audioLoading" @click="playPage">
            {{ audioLoading ? '加载中…' : '🔊 听本页' }}
          </button>
          <text v-if="audioErr" class="audio-err">{{ audioErr }}</text>
        </view>

        <view class="nav">
          <button class="btn-ghost" :disabled="pageIdx === 0" @click="prev">← 上一页</button>
          <button
            v-if="pageIdx < book.pages.length - 1"
            class="btn-primary"
            @click="nextPage"
          >下一页 →</button>
          <button v-else class="btn-primary" @click="toQuiz">读完啦 →</button>
        </view>
      </template>
    </view>

    <!-- 小测 -->
    <view v-if="stage === 'quiz' && book" class="card quiz">
      <text class="q">{{ book.quiz.prompt }}</text>
      <view class="opts">
        <view
          v-for="(o, i) in book.quiz.options"
          :key="i"
          class="opt"
          :class="{
            ok: answered && i === book.quiz.correctIndex,
            no: answered && pickedIdx === i && i !== book.quiz.correctIndex,
          }"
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

    <view v-if="stage === 'done' && book" class="card done-card">
      <text class="big-emo">🏆</text>
      <text class="h1">读完《{{ book.title }}》啦</text>
      <text class="sub">又记住一个新故事！</text>
      <button class="btn-primary" @click="backShelf">读下一本</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { onHide, onLoad, onShow, onUnload } from '@dcloudio/uni-app'
import { createSongAudio, type SongAudioController } from '@/services/song-audio'
import {
  shelfItemFromStory,
  storybooksForLevel,
} from '@/services/storybooks/catalog'
import { loadStorybook, type StoryBookContent } from '@/services/storybooks/loadBook'
import { speakEnglish, stopSpeakEnglish } from '@/services/tts-audio'
import { ensureAccess } from '@/utils/guard'
import { useLearningStore } from '@/stores/learning'

const learning = useLearningStore()

const shelfLoading = ref(false)
const shelf = computed(() =>
  storybooksForLevel(learning.goal.currentLevel).map(shelfItemFromStory),
)

const book = ref<StoryBookContent | null>(null)
const pageIdx = ref(0)
const stage = ref<'read' | 'quiz' | 'done'>('read')
const pickedIdx = ref<number | null>(null)
const answered = ref(false)
const loading = ref(false)
const loadError = ref('')
const audioLoading = ref(false)
const audioErr = ref('')
const pendingOpenId = ref('')

let pageCtrl: SongAudioController | null = null

const activePage = computed(() => book.value!.pages[pageIdx.value])

onLoad((query) => {
  const id = typeof query?.id === 'string' ? decodeURIComponent(query.id).trim() : ''
  if (id) pendingOpenId.value = id
})

onShow(async () => {
  await ensureAccess('/pages/learn/reader')
  shelfLoading.value = false
  if (pendingOpenId.value && !book.value && !loading.value) {
    const id = pendingOpenId.value
    pendingOpenId.value = ''
    void open(id)
  }
})
onHide(() => stopAllAudio())
onUnload(() => stopAllAudio())

watch(pageIdx, () => {
  if (book.value && stage.value === 'read') void playPage()
})

function stopAllAudio() {
  stopSpeakEnglish()
  pageCtrl?.destroy()
  pageCtrl = null
}

function backShelf() {
  stopAllAudio()
  book.value = null
  stage.value = 'read'
  loadError.value = ''
}

async function open(id: string) {
  stopAllAudio()
  loading.value = true
  loadError.value = ''
  pageIdx.value = 0
  stage.value = 'read'
  pickedIdx.value = null
  answered.value = false
  book.value = null
  try {
    const loaded = await loadStorybook(id)
    book.value = loaded.book
    void playPage()
  } catch (e) {
    loadError.value = e instanceof Error ? e.message : '绘本加载失败'
  } finally {
    loading.value = false
  }
}

async function playPage() {
  if (!book.value) return
  const page = activePage.value
  if (!page) return
  audioErr.value = ''
  audioLoading.value = true
  stopAllAudio()
  try {
    if (page.audioUrl) {
      pageCtrl = await createSongAudio(page.audioUrl, {
        onError: (m) => {
          audioErr.value = m
        },
      })
      pageCtrl.play()
    } else {
      await speakEnglish(page.text)
    }
  } catch (e) {
    try {
      await speakEnglish(page.text)
    } catch (e2) {
      audioErr.value = e2 instanceof Error ? e2.message : '播放失败'
    }
  } finally {
    audioLoading.value = false
  }
}

async function playWord(w: string) {
  audioErr.value = ''
  stopAllAudio()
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
  stopAllAudio()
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
  if (!book.value) return
  const pass = pickedIdx.value === book.value.quiz.correctIndex
  learning.completeByRoute('reader', {
    pass,
    score: pass ? 1 : 0,
    questionId: book.value.quiz.questionId,
    rawAnswer: pickedIdx.value,
    evaluationSource: 'rule',
  })
  stage.value = 'done'
}
</script>

<style scoped>
.list {
  display: flex;
  flex-direction: column;
}
.sub {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  font-weight: 700;
  color: var(--c-muted);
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
  padding: 20rpx;
  border-radius: 28rpx;
  background: #fff;
  box-shadow: 0 12rpx 28rpx rgba(39, 54, 79, 0.1);
}
.cover-img {
  width: 140rpx;
  height: 160rpx;
  border-radius: 16rpx;
  background: #eef3f9;
  flex-shrink: 0;
}
.info {
  flex: 1;
  min-width: 0;
}
.info .t {
  display: block;
  font-size: 30rpx;
  font-weight: 900;
  color: var(--c-navy);
}
.info .s {
  display: block;
  margin-top: 6rpx;
  font-size: 22rpx;
  color: var(--c-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.go {
  font-size: 36rpx;
  font-weight: 800;
  color: var(--c-muted);
}
.credit {
  display: block;
  margin-top: 24rpx;
  text-align: center;
  font-size: 20rpx;
  color: var(--c-muted);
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
  background: transparent;
  padding: 0;
  margin: 0;
  line-height: 1.2;
}
.page-art {
  width: 100%;
  height: 420rpx;
  border-radius: 0;
  background: #fff;
  display: block;
}
.text-card {
  margin-top: 20rpx;
  padding: 28rpx;
  background: #fff;
  border-radius: 24rpx;
}
.listen-btn {
  margin-top: 16rpx;
  width: 100%;
}
.audio-err,
.empty.err {
  display: block;
  margin-top: 8rpx;
  font-size: 22rpx;
  color: var(--c-error);
  font-weight: 700;
}
.empty {
  padding: 40rpx 0;
  text-align: center;
  color: var(--c-muted);
  font-weight: 700;
}
.en {
  display: block;
  font-size: 36rpx;
  font-weight: 800;
  color: var(--c-navy);
  line-height: 1.45;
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
