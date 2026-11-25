<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppShell from '@/components/AppShell.vue'
import BookScene from '@/components/BookScene.vue'
import { getBook } from '@/mock/books'
import {
  parseStorybooksId,
  storybooksContentId,
  storybooksForLevel,
  type StorybooksMeta,
} from '@/services/storybooks/catalog'
import { loadStorybook, shelfItemFromStory } from '@/services/storybooks/loadBook'
import type { BookContent } from '@/types/learning'
import PlayIcon from '@/components/PlayIcon.vue'
import { useLearningStore } from '@/stores/learning'
import { speakEnglish, warmUpTts } from '@/utils/tts'

onMounted(() => warmUpTts())

const store = useLearningStore()
const route = useRoute()
const pageIdx = ref(0)
const quizAnswer = ref<number | null>(null)
const msg = ref('')
const playingWord = ref('')
const loading = ref(false)
const loadError = ref('')
const book = ref<BookContent | null>(null)
const activeId = ref('')
const flipping = ref(false)
const flipDir = ref<'next' | 'prev'>('next')
const audioMode = ref<'human' | 'tts' | 'idle'>('idle')
const humanPlaying = ref(false)

let cancelSpeak: (() => void) | null = null
let pageAudio: HTMLAudioElement | null = null

const activity = computed(() => {
  const id = typeof route.query.activityId === 'string' ? route.query.activityId : undefined
  if (id) return store.activities.find((a) => a.activityId === id)
  return store.activities.find((a) => a.category === 'read')
})

const shelf = computed(() => storybooksForLevel(store.goal.currentLevel).map(shelfItemFromStory))
const page = computed(() => book.value?.pages[pageIdx.value])
const words = computed(() => tokenize(page.value?.text || ''))
const hasHumanAudio = computed(() => Boolean(page.value?.audioUrl))

watch(
  () => store.goal.currentLevel,
  () => {
    const first = storybooksForLevel(store.goal.currentLevel)[0]
    if (first) void openBook(first)
  },
)

watch(
  () => [store.activeBookId, activity.value?.contentId] as const,
  ([activeBookId]) => {
    const id = parseStorybooksId(activeBookId) || storybooksForLevel(store.goal.currentLevel)[0]?.id
    if (id && id !== activeId.value) {
      const meta =
        storybooksForLevel(store.goal.currentLevel).find((b) => b.id === id) ||
        storybooksForLevel(store.goal.currentLevel)[0]
      if (meta) void openBook(meta)
    }
  },
  { immediate: true },
)

watch(pageIdx, () => {
  stopAllAudio()
})

onUnmounted(() => {
  stopAllAudio()
})

function tokenize(text: string) {
  return text.split(/(\s+)/).filter((t) => t.length > 0)
}

function isWord(token: string) {
  return /[a-zA-Z]/.test(token)
}

function stopAllAudio() {
  cancelSpeak?.()
  cancelSpeak = null
  playingWord.value = ''
  humanPlaying.value = false
  audioMode.value = 'idle'
  if (pageAudio) {
    pageAudio.pause()
    pageAudio.onended = null
    pageAudio.onerror = null
    pageAudio = null
  }
}

async function openBook(meta: StorybooksMeta) {
  stopAllAudio()
  loading.value = true
  loadError.value = ''
  pageIdx.value = 0
  quizAnswer.value = null
  msg.value = ''
  activeId.value = meta.id
  store.setActiveBook(storybooksContentId(meta.id))
  try {
    const loaded = await loadStorybook(meta.id)
    book.value = loaded.book
  } catch (e) {
    const fallback = getBook(store.levelBooks[0]?.contentId || '') || store.levelBooks[0] || null
    book.value = fallback
    loadError.value = e instanceof Error ? e.message : '绘本加载失败'
  } finally {
    loading.value = false
  }
}

function selectShelf(id: string) {
  const meta = storybooksForLevel(store.goal.currentLevel).find((b) => b.id === id)
  if (meta) void openBook(meta)
}

function goTo(nextIdx: number, dir: 'next' | 'prev') {
  if (!book.value || flipping.value) return
  if (nextIdx < 0 || nextIdx >= book.value.pages.length) return
  flipDir.value = dir
  flipping.value = true
  window.setTimeout(() => {
    pageIdx.value = nextIdx
    flipping.value = false
    if (dir === 'next') {
      store.recordAttempt({
        activityId: activity.value?.activityId ?? 'read',
        levelId: store.goal.currentLevel,
        competencyId: 'reading',
        contentId: book.value!.contentId,
        action: 'replay',
        evaluationSource: 'rule',
        verifiedStatus: 'unverified',
        rawAnswer: { behavior: 'page_view', page: nextIdx + 1 },
      })
    }
  }, 220)
}

function next() {
  goTo(pageIdx.value + 1, 'next')
}

function prev() {
  goTo(pageIdx.value - 1, 'prev')
}

function speakTts(text: string) {
  const clean = text.trim()
  if (!clean) return
  cancelSpeak?.()
  playingWord.value = clean
  audioMode.value = 'tts'
  cancelSpeak = speakEnglish(clean, {
    rate: 0.92,
    pitch: 1,
    onEnd: () => {
      if (playingWord.value === clean) playingWord.value = ''
      cancelSpeak = null
      if (audioMode.value === 'tts') audioMode.value = 'idle'
    },
  })
}

function playHumanPage() {
  const url = page.value?.audioUrl
  if (!url) {
    speakTts(page.value?.text || '')
    return
  }
  stopAllAudio()
  audioMode.value = 'human'
  humanPlaying.value = true
  const audio = new Audio(url)
  pageAudio = audio
  audio.onended = () => {
    humanPlaying.value = false
    audioMode.value = 'idle'
    pageAudio = null
  }
  audio.onerror = () => {
    humanPlaying.value = false
    // 真人轨失败时退回 TTS
    speakTts(page.value?.text || '')
  }
  void audio.play().catch(() => {
    humanPlaying.value = false
    speakTts(page.value?.text || '')
  })
}

function speakPage() {
  if (page.value?.audioUrl) playHumanPage()
  else speakTts(page.value?.text || '')
}

function speakWord(token: string) {
  // 点词仍用 TTS（真人轨是整页）
  stopAllAudio()
  speakTts(token)
}

function submitQuiz() {
  if (!book.value || quizAnswer.value == null) return
  const pass = quizAnswer.value === book.value.quiz.correctIndex
  const activityId = activity.value?.activityId ?? store.activities.find((a) => a.category === 'read')?.activityId
  if (activityId) {
    store.completeActivity(activityId, {
      pass,
      score: pass ? 1 : 0,
      questionId: book.value.quiz.questionId,
      rawAnswer: { pagesRead: pageIdx.value + 1, quiz: quizAnswer.value, bookId: book.value.contentId },
    })
  }
  msg.value = pass
    ? '理解题通过：听读 + 理解才算证据；仍待家长复核。'
    : '理解未过：可以再听一页后再试。翻页不会被当成已掌握。'
}
</script>

<template>
  <AppShell
    mode="child"
    active="reader"
    title="绘本乐园"
    :subtitle="`英语超市产品 · Storybooks 开源有声 · 翻页 ≠ 掌握`"
    chip="产品"
  >
    <div class="card reader-card">
      <div class="row space head">
        <div class="card-title">
          🎧 {{ book?.title || '加载中…' }}
          <span v-if="book" class="tag purple">{{ book.theme }}</span>
          <span v-if="hasHumanAudio" class="tag green">真人朗读</span>
        </div>
        <span v-if="book" class="tag">第 {{ pageIdx + 1 }} / {{ book.pages.length }} 页</span>
      </div>

      <p v-if="loading" class="tiny-note">正在打开有声绘本…</p>
      <p v-else-if="loadError && !page?.imageUrl" class="err">{{ loadError }}（已尝试本地备用）</p>

      <div
        class="book-spread"
        :class="{ flipping, 'flip-next': flipDir === 'next', 'flip-prev': flipDir === 'prev' }"
      >
        <div class="spine" aria-hidden="true" />

        <section class="book-page left">
          <div v-if="page?.imageUrl" class="art">
            <img :src="page.imageUrl" :alt="page.imageHint || book?.title || 'story page'" />
          </div>
          <BookScene v-else-if="page?.scene" :scene="page.scene" />
          <div v-else class="art empty">暂无插画</div>
        </section>

        <section class="book-page right">
          <div class="page-num">{{ pageIdx + 1 }}</div>
          <div class="book-text" aria-live="polite">
            <template v-for="(token, i) in words" :key="i">
              <button
                v-if="isWord(token)"
                type="button"
                class="hot"
                :class="{ on: playingWord === token.trim() }"
                @click="speakWord(token)"
              >
                {{ token }}
              </button>
              <span v-else>{{ token }}</span>
            </template>
          </div>
          <button
            class="button secondary listen play-page"
            type="button"
            :disabled="!page?.text"
            @click="speakPage"
          >
            <PlayIcon :playing="humanPlaying" :size="16" />
            <span v-if="humanPlaying">播放中…</span>
            <span v-else-if="hasHumanAudio">播放本页</span>
            <span v-else>播放本页</span>
          </button>
          <p v-if="hasHumanAudio" class="audio-note">本页为真人录音；点单词仍可用清晰跟读声</p>
        </section>
      </div>

      <div class="book-toolbar">
        <button class="button light" type="button" :disabled="pageIdx === 0 || loading || flipping" @click="prev">
          ← 上一页
        </button>
        <div class="row dots">
          <span
            v-for="(_, i) in book?.pages || []"
            :key="i"
            class="little-dot"
            :class="{ active: i === pageIdx }"
          />
        </div>
        <button
          class="button"
          type="button"
          :disabled="!book || pageIdx >= book.pages.length - 1 || loading || flipping"
          @click="next"
        >
          下一页 →
        </button>
      </div>

      <p v-if="book" class="credit">
        {{ book.source }} ·
        <a href="https://www.storybookscanada.ca/" target="_blank" rel="noopener noreferrer">Storybooks Canada</a>
        /
        <a href="https://www.africanstorybook.org/" target="_blank" rel="noopener noreferrer">African Storybook</a>
        · {{ book.license }}
      </p>
    </div>

    <template #aside>
      <div class="stack">
        <div class="card">
          <div class="card-title">📚 本级有声书架</div>
          <p class="tiny-note">
            {{ store.goal.currentLevel }} · {{ store.currentLevelMeta?.weekTheme || '主题对齐' }} · 真人按页朗读
          </p>
          <button
            v-for="b in shelf"
            :key="b.contentId"
            type="button"
            class="book-pick"
            :class="{ on: b.id === activeId }"
            @click="selectShelf(b.id)"
          >
            <img class="cover" :src="b.coverUrl" :alt="b.title" loading="lazy" />
            <div>
              <b>{{ b.title }}</b>
              <small>🎧 真人 · {{ b.theme }}</small>
            </div>
          </button>
        </div>

        <div v-if="book" class="card">
          <div class="card-title">📘 读后理解</div>
          <p class="tiny-note">{{ book.quiz.prompt }}</p>
          <label
            v-for="(opt, i) in book.quiz.options"
            :key="opt"
            class="tiny-note"
            style="display: flex; gap: 8px; margin: 8px 0"
          >
            <input v-model="quizAnswer" type="radio" name="quiz" :value="i" />
            {{ opt }}
          </label>
          <button class="button secondary" style="width: 100%; margin-top: 8px" type="button" @click="submitQuiz">
            提交理解题 →
          </button>
          <div v-if="msg" class="feedback-box" style="margin-top: 12px; font-size: 13px">{{ msg }}</div>
        </div>
      </div>
    </template>
  </AppShell>
</template>

<style scoped>
.reader-card {
  min-height: 560px;
}
.head {
  margin-bottom: 14px;
}
.book-spread {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  min-height: 420px;
  border-radius: 18px;
  overflow: hidden;
  border: 1px solid #e2d5bf;
  background: #fffaf2;
  box-shadow:
    0 14px 28px rgba(90, 70, 40, 0.1),
    inset 0 0 0 1px rgba(255, 255, 255, 0.6);
  transform-origin: center;
  transition: transform 0.22s ease, opacity 0.22s ease;
}
.book-spread.flipping.flip-next {
  transform: perspective(900px) rotateY(-7deg);
  opacity: 0.86;
}
.book-spread.flipping.flip-prev {
  transform: perspective(900px) rotateY(7deg);
  opacity: 0.86;
}
.spine {
  position: absolute;
  left: 50%;
  top: 0;
  bottom: 0;
  width: 18px;
  transform: translateX(-50%);
  background: linear-gradient(
    90deg,
    rgba(80, 60, 30, 0.08),
    rgba(255, 255, 255, 0.55) 45%,
    rgba(80, 60, 30, 0.12)
  );
  z-index: 2;
  pointer-events: none;
}
.book-page {
  min-height: 420px;
  display: flex;
  flex-direction: column;
  position: relative;
}
.book-page.left {
  background: #f3f7ff;
  border-right: 1px solid #eadfcd;
  padding: 14px;
  justify-content: center;
}
.book-page.right {
  background: linear-gradient(180deg, #fffdf8, #fff6e8);
  padding: 28px 28px 22px 34px;
  justify-content: center;
  gap: 12px;
}
.art {
  width: 100%;
  height: 100%;
  min-height: 360px;
  border-radius: 12px;
  overflow: hidden;
  background: #fff;
  display: grid;
  place-items: center;
}
.art img {
  width: 100%;
  height: 100%;
  max-height: 390px;
  object-fit: contain;
}
.art.empty {
  color: #8091ac;
  font-weight: 700;
}
.page-num {
  position: absolute;
  top: 14px;
  right: 18px;
  font-size: 12px;
  font-weight: 750;
  color: #a08b6a;
}
.book-text {
  font-size: clamp(24px, 2.8vw, 32px);
  line-height: 1.55;
  font-weight: 800;
  color: #27456a;
}
.listen {
  align-self: flex-start;
}
.play-page {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.audio-note {
  margin: 0;
  font-size: 12px;
  color: #7a8aa8;
}
.hot {
  border: 0;
  background: transparent;
  border-radius: 6px;
  padding: 0 2px;
  font: inherit;
  font-weight: 850;
  cursor: pointer;
  color: #27456a;
}
.hot:hover {
  background: #fff0a6;
}
.hot.on {
  background: #ffd36a;
}
.book-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 16px;
}
.dots {
  flex-wrap: wrap;
  justify-content: center;
}
.credit {
  margin: 12px 0 0;
  font-size: 12px;
  color: #8091ac;
}
.credit a {
  color: #3478f6;
  font-weight: 700;
}
.err {
  color: #b42318;
  font-size: 13px;
  font-weight: 700;
}
.book-pick {
  width: 100%;
  display: flex;
  gap: 10px;
  align-items: center;
  text-align: left;
  border: 1.5px solid #dbe5f8;
  background: #f8fbff;
  border-radius: 14px;
  padding: 10px;
  margin-top: 8px;
  cursor: pointer;
}
.book-pick.on {
  border-color: #3478f6;
  background: #eaf3ff;
}
.book-pick .cover {
  width: 52px;
  height: 52px;
  object-fit: cover;
  border-radius: 10px;
  background: #e8eef8;
  flex-shrink: 0;
}
.book-pick b {
  display: block;
  font-size: 14px;
}
.book-pick small {
  color: #657698;
  font-size: 11px;
}
@media (max-width: 900px) {
  .book-spread {
    grid-template-columns: 1fr;
  }
  .spine {
    display: none;
  }
  .book-page.left {
    border-right: 0;
    border-bottom: 1px solid #eadfcd;
    min-height: 280px;
  }
  .book-page.right {
    min-height: auto;
    padding: 20px;
  }
  .art,
  .art img {
    min-height: 240px;
    max-height: 280px;
  }
}
</style>
