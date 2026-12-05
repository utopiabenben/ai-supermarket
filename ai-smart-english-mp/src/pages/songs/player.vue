<template>
  <view class="page">
    <view v-if="!song" class="loading">加载中…</view>
    <template v-else>
      <view class="cover-wrap">
        <image class="cover" :src="coverUrl" mode="widthFix" />
      </view>
      <text class="badge">{{ song.badge }}</text>
      <text class="en">{{ song.titleEn }}</text>
      <text class="zh">{{ song.titleZh }}</text>

      <!-- 只保留两排主按钮 -->
      <view class="controls">
        <view class="controls-row">
          <button
            class="ctrl-btn primary"
            type="button"
            hover-class="ctrl-btn-hover"
            :loading="loadingAudio && !audioReady"
            :disabled="(loadingAudio && !audioReady) || singRecording"
            @tap.stop="toggle"
          >
            {{ playButtonLabel }}
          </button>
          <button
            class="ctrl-btn mic"
            type="button"
            hover-class="ctrl-btn-hover"
            :class="{ on: singRecording }"
            :loading="singAssessing"
            :disabled="!audioReady || singAssessing"
            @tap.stop="onSingTap"
          >
            {{ singRecording ? '结束跟唱' : '开始跟唱' }}
          </button>
        </view>
        <view class="controls-row">
          <button
            class="ctrl-btn"
            type="button"
            hover-class="ctrl-btn-hover"
            :class="{ on: panel === 'vocab' }"
            :disabled="singRecording"
            @tap.stop="panel = 'vocab'"
          >
            词汇
          </button>
          <button
            class="ctrl-btn"
            type="button"
            hover-class="ctrl-btn-hover"
            :class="{ on: panel === 'blank' }"
            :disabled="singRecording"
            @tap.stop="panel = 'blank'"
          >
            填空
          </button>
          <button
            class="ctrl-btn"
            type="button"
            hover-class="ctrl-btn-hover"
            :loading="printing"
            :disabled="singRecording"
            @tap.stop="openPrintSheet"
          >
            打印
          </button>
        </view>
      </view>

      <view v-if="printOpen" class="print-mask" @click="printOpen = false">
        <view class="print-sheet" @click.stop>
          <text class="print-title">打印练习单</text>
          <text class="print-sub">生成 PDF 后可用系统分享打印</text>
          <label class="print-opt" @click="togglePrintSec('vocab')">
            <text class="check" :class="{ on: printSecs.vocab }">{{ printSecs.vocab ? '✓' : '' }}</text>
            <text>单词</text>
          </label>
          <label class="print-opt" @click="togglePrintSec('phrases')">
            <text class="check" :class="{ on: printSecs.phrases }">{{ printSecs.phrases ? '✓' : '' }}</text>
            <text>词组</text>
          </label>
          <label class="print-opt" @click="togglePrintSec('blanks')">
            <text class="check" :class="{ on: printSecs.blanks }">{{ printSecs.blanks ? '✓' : '' }}</text>
            <text>歌词填空</text>
          </label>
          <view class="print-actions">
            <button class="ctrl-btn" @click="printOpen = false">取消</button>
            <button class="ctrl-btn primary" :loading="printing" @click="confirmPrint">生成 PDF</button>
          </view>
        </view>
      </view>

      <!-- 默认：跟唱 / 歌词 -->
      <view v-if="panel === 'sing'" class="panel">
        <text class="follow-tip">点整句可重播；点单词可发音；跟唱会放背景音乐</text>
        <view v-if="loadingAudio && !audioReady" class="progress-wrap">
          <view class="progress-track">
            <view class="progress-fill" :style="{ width: downloadPct + '%' }" />
          </view>
          <text class="progress-txt">音频加载中 {{ downloadPct }}%</text>
        </view>
        <view v-if="singHint" class="sing-hint">{{ singHint }}</view>
        <view v-if="singAssessMsg" class="sing-result">
          <text class="sing-msg">{{ singAssessMsg }}</text>
          <view v-if="singStars != null" class="sing-stars">
            <text v-for="i in 3" :key="i" class="star">{{ i <= (singStars || 0) ? '⭐' : '☆' }}</text>
          </view>
          <text v-if="singTranscript" class="sing-heard">听到：{{ singTranscript }}</text>
          <button
            v-if="hasNextLine"
            class="ctrl-btn primary ghost-full"
            type="button"
            @tap.stop="goNextSingLine"
          >
            下一句
          </button>
        </view>
        <view v-if="audioErrorMsg" class="audio-box">
          <text class="audio-error">{{ audioErrorMsg }}</text>
          <button class="btn-ghost retry" @click="retryAudio">重新加载音频</button>
        </view>

        <view v-if="activeLine" class="now-card">
          <text class="now-label">当前句 {{ activeIdx + 1 }} / {{ lyrics.length }} · 点词可发音</text>
          <view class="now-words">
            <text
              v-for="(w, wi) in activeWordParts"
              :key="wi"
              class="nw"
              :class="{
                key: w.key,
                on: w.word && wordIndexInLine(Math.max(0, activeIdx), wi) === activeWordIdx,
                done: w.word && wordIndexInLine(Math.max(0, activeIdx), wi) < activeWordIdx,
              }"
              @tap.stop="onWordTap(w)"
              >{{ w.text }}</text
            >
          </view>
          <text class="now-zh">{{ activeLine.zh }}</text>
        </view>

        <view v-if="lyricsError" class="lyrics-fallback" @click="retryLyrics">
          <text>歌词加载失败，点击重试</text>
        </view>
        <scroll-view v-else scroll-y class="lyrics" :scroll-into-view="scrollInto">
          <view
            v-for="(line, idx) in lyrics"
            :id="'L' + idx"
            :key="idx"
            class="line"
            :class="{ active: idx === activeIdx }"
            @tap="onLineTap(idx)"
          >
            <view class="line-head">
              <text class="line-idx">{{ idx + 1 }}</text>
              <text v-if="idx === activeIdx" class="line-replay">点这句重播</text>
            </view>
            <view class="en-line">
              <text
                v-for="(w, wi) in lineParts[idx]"
                :key="wi"
                class="lw"
                :class="{ key: w.key, on: idx === activeIdx && w.word && wordIndexInLine(idx, wi) === activeWordIdx }"
                @tap.stop="onWordTap(w)"
                >{{ w.text }}</text
              >
            </view>
            <text class="zh-line">{{ line.zh }}</text>
          </view>
        </scroll-view>
      </view>

      <view v-else-if="panel === 'vocab'" class="panel">
        <view class="panel-back" @tap="panel = 'sing'">← 回歌曲</view>
        <text class="section">单词 · {{ vocab.length }}</text>
        <text class="hint">点击可发音</text>
        <view v-if="!vocab.length" class="empty">本首暂无单词表</view>
        <view v-for="(v, i) in vocab" :key="i" class="vocab-row" @tap="speakText(v.en)">
          <text class="v-en">{{ v.en }}</text>
          <text class="v-ipa">{{ v.ipa }}</text>
          <text class="v-zh">{{ v.zh }}</text>
        </view>
        <text class="section phrase-section">词组 · {{ phraseCount }}</text>
        <text class="hint">中英对照 · 点击可发音</text>
        <view v-if="!phrases.length" class="empty">本首暂无词组</view>
        <view v-for="(g, gi) in phrases" :key="gi" class="phrase-group">
          <text class="g-title">{{ g.group }}</text>
          <view
            v-for="(it, ii) in g.items"
            :key="ii"
            class="phrase-row"
            @tap="speakText(it.en)"
          >
            <text class="p-en">{{ it.en }}</text>
            <text class="p-zh">{{ it.zh }}</text>
          </view>
        </view>
      </view>

      <view v-else class="panel">
        <view class="panel-back" @tap="panel = 'sing'">← 回歌曲</view>
        <text class="section">歌曲填空</text>
        <text class="hint">在空格里填英文单词，填完点「检查答案」；喇叭可听原句</text>
        <view v-if="!blankExercises.length" class="empty">本首暂无可填空句</view>

        <view v-for="ex in blankExercises" :key="ex.lineIdx" class="blank-card">
          <view class="blank-top">
            <text class="blank-no">第 {{ ex.lineIdx + 1 }} 句</text>
            <text class="blank-listen" @tap.stop="listenBlankLine(ex.lineIdx, ex.enFull)">听原句</text>
          </view>
          <view class="blank-line">
            <template v-for="(p, pi) in ex.parts" :key="pi">
              <text v-if="p.type === 'text'" class="blank-text">{{ p.text }}</text>
              <input
                v-else
                class="blank-input"
                :class="{
                  ok: blankChecked && blankResults[p.slotKey] === true,
                  bad: blankChecked && blankResults[p.slotKey] === false,
                }"
                type="text"
                :value="blankAnswers[p.slotKey] || ''"
                :disabled="blankChecked"
                placeholder=""
                @input="onBlankInput(p.slotKey, $event)"
              />
            </template>
          </view>
          <text class="blank-zh">{{ ex.zh }}</text>
          <text
            v-if="blankChecked && ex.slotKeys.some((k) => blankResults[k] === false)"
            class="blank-ans"
          >
            正确答案：{{ ex.slotKeys.map((k) => blankAnswerMap[k]).join(' / ') }}
          </text>
        </view>

        <view v-if="blankExercises.length" class="blank-actions">
          <button class="ctrl-btn primary" type="button" @tap="checkBlanks">
            {{ blankChecked ? '再检查一次' : '检查答案' }}
          </button>
          <button class="ctrl-btn" type="button" @tap="resetBlanks">清空重填</button>
        </view>
        <view v-if="blankChecked" class="blank-score">
          对了 {{ blankCorrectCount }} / {{ blankTotalCount }} 个空
          {{ blankCorrectCount === blankTotalCount ? ' · 全对！' : '' }}
        </view>
      </view>
    </template>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onHide, onLoad, onUnload } from '@dcloudio/uni-app'
import {
  approxWordTimeline,
  loadSongCatalog,
  loadSongContent,
  openWorksheetPdf,
  songAssetUrl,
  tokenizeLyric,
  type SongCatalogItem,
  type SongLyricLine,
  type SongPhraseGroup,
  type SongVocabItem,
  type WorksheetSection,
} from '@/services/songs'
import {
  createSongAudio,
  type SongAudioController,
} from '@/services/song-audio'
import { assessSpeech } from '@/services/speech'
import { speakEnglish, stopSpeakEnglish } from '@/services/tts-audio'
import { ensureAccess } from '@/utils/guard'
import { useLearningStore } from '@/stores/learning'

const learning = useLearningStore()
let markedComplete = false

const panel = ref<'sing' | 'vocab' | 'blank'>('sing')

function onSingTap() {
  panel.value = 'sing'
  void toggleSingAlong()
}

const song = ref<SongCatalogItem | null>(null)
const lyrics = ref<SongLyricLine[]>([])
const timeline = ref<Array<{ start: number; end?: number | null }>>([])
const vocab = ref<SongVocabItem[]>([])
const phrases = ref<SongPhraseGroup[]>([])
const phraseCount = computed(() =>
  phrases.value.reduce((n, g) => n + (g.items?.length || 0), 0),
)
const lyricsError = ref(false)
const coverUrl = ref('')
const audioUrl = ref('')
const playing = ref(false)
const audioReady = ref(false)
const loadingAudio = ref(false)
const downloadPct = ref(0)
const activeIdx = ref(-1)
const activeWordIdx = ref(-1)
const audioErrorMsg = ref('')
const scrollInto = ref('')
const printOpen = ref(false)
const printing = ref(false)
const printSecs = ref({ vocab: true, phrases: true, blanks: true })
const singRecording = ref(false)
const singAssessing = ref(false)
const singAssessMsg = ref('')
const singStars = ref<number | null>(null)
const singTranscript = ref('')
const singHint = ref('')

let singRecorder: UniApp.RecorderManager | null = null
let singRecPath = ''
let singRecStartedAt = 0
let singLineIdx = 0
let singLineEnd = 0
let singAutoStopTimer: ReturnType<typeof setTimeout> | null = null
const SING_BGM_VOLUME = 0.48
const NORMAL_VOLUME = 1

const hasNextLine = computed(
  () => lyrics.value.length > 0 && Math.max(0, activeIdx.value) < lyrics.value.length - 1,
)

function currentSingLineIdx() {
  return activeIdx.value >= 0 ? activeIdx.value : 0
}

function getSingRecorder() {
  if (!singRecorder) singRecorder = uni.getRecorderManager()
  return singRecorder
}

function clearSingAutoStop() {
  if (singAutoStopTimer) {
    clearTimeout(singAutoStopTimer)
    singAutoStopTimer = null
  }
}

function restoreSongVolume() {
  controller?.setVolume(NORMAL_VOLUME)
}

function stopSingAlongMedia() {
  clearSingAutoStop()
  try {
    if (singRecording.value) getSingRecorder().stop()
  } catch {
    /* ignore */
  }
  controller?.pause()
  restoreSongVolume()
}

function ensureRecordAuth(): Promise<boolean> {
  return new Promise((resolve) => {
    uni.authorize({
      scope: 'scope.record',
      success: () => resolve(true),
      fail: () => {
        uni.showModal({
          title: '需要麦克风',
          content: '跟唱评分需要使用麦克风，请在设置中允许录音权限。',
          confirmText: '去设置',
          success: (res) => {
            if (res.confirm) uni.openSetting({})
          },
        })
        resolve(false)
      },
    })
  })
}

async function toggleSingAlong() {
  if (singAssessing.value) return
  const rec = getSingRecorder()
  if (singRecording.value) {
    clearSingAutoStop()
    rec.stop()
    return
  }

  if (!controller || !audioReady.value) {
    uni.showToast({ title: '请先等音频加载完', icon: 'none' })
    return
  }

  const ok = await ensureRecordAuth()
  if (!ok) return

  const idx = currentSingLineIdx()
  const line = lyrics.value[idx]
  const tl = timeline.value[idx]
  if (!line?.en) {
    uni.showToast({ title: '暂无歌词', icon: 'none' })
    return
  }

  stopSpeakEnglish()
  activeIdx.value = idx
  scrollInto.value = 'L' + idx
  singLineIdx = idx
  singLineEnd = tl?.end ?? (tl?.start ?? 0) + 5

  singAssessMsg.value = ''
  singStars.value = null
  singTranscript.value = ''
  singHint.value = '背景音乐已起，跟着唱；结束可点按钮或等本句播完'
  singRecording.value = true
  singRecStartedAt = Date.now()
  singRecPath = ''

  // 背景音乐：跳到本句开头，略降音量，边播边录
  const startAt = tl?.start ?? 0
  controller.setVolume(SING_BGM_VOLUME)
  controller.seek(startAt)
  controller.play()

  const lineMs = Math.min(
    18000,
    Math.max(2500, Math.round((singLineEnd - startAt + 0.6) * 1000)),
  )
  clearSingAutoStop()
  singAutoStopTimer = setTimeout(() => {
    if (singRecording.value) {
      try {
        getSingRecorder().stop()
      } catch {
        /* ignore */
      }
    }
  }, lineMs)

  rec.onStop(async (res) => {
    clearSingAutoStop()
    singRecording.value = false
    singHint.value = ''
    controller?.pause()
    restoreSongVolume()
    if (!res?.tempFilePath) {
      singAssessMsg.value = '没录上，再试一次'
      return
    }
    singRecPath = res.tempFilePath
    await runSingAssess(line.en || '')
  })
  rec.onError(() => {
    clearSingAutoStop()
    singRecording.value = false
    singHint.value = ''
    controller?.pause()
    restoreSongVolume()
    singAssessMsg.value = '录音失败，请检查麦克风权限'
  })

  try {
    rec.start({
      format: 'mp3',
      duration: Math.min(20000, lineMs + 1000),
      sampleRate: 16000,
      numberOfChannels: 1,
    })
  } catch {
    clearSingAutoStop()
    singRecording.value = false
    controller?.pause()
    restoreSongVolume()
    singAssessMsg.value = '无法启动录音'
  }
}

async function runSingAssess(reference: string) {
  if (!singRecPath) return
  singAssessing.value = true
  singAssessMsg.value = '正在评分…'
  try {
    const durationSec = Math.max(0.5, (Date.now() - singRecStartedAt) / 1000)
    const r = await assessSpeech(singRecPath, reference, { durationSec })
    if (r.degraded) {
      singAssessMsg.value = r.message || '评测暂不可用，可再唱一次或自评'
      singStars.value = null
      return
    }
    singStars.value = r.stars ?? (r.pass ? 2 : 0)
    singTranscript.value = r.transcript || ''
    singAssessMsg.value =
      r.feedback || r.message || (r.pass ? '唱得不错！' : '再唱一遍会更好')
    if (!markedComplete && (r.pass || (r.score ?? 0) >= 60)) {
      markedComplete = true
      learning.completeByRoute('songs', {
        pass: !!r.pass,
        score: r.score,
        evaluationSource: 'speech',
        rawAnswer: {
          songId: song.value?.id,
          line: reference,
          transcript: r.transcript,
        },
      })
    }
  } finally {
    singAssessing.value = false
  }
}

function goNextSingLine() {
  const next = currentSingLineIdx() + 1
  if (next >= lyrics.value.length) return
  activeIdx.value = next
  activeWordIdx.value = -1
  scrollInto.value = 'L' + next
  singAssessMsg.value = ''
  singStars.value = null
  singTranscript.value = ''
  singHint.value = '点「开始跟唱」：音乐会从头句播放，你跟着唱'
  if (controller && audioReady.value && timeline.value[next]) {
    controller.seek(timeline.value[next].start)
  }
}

function openPrintSheet() {
  printOpen.value = true
}

function togglePrintSec(key: WorksheetSection) {
  printSecs.value = { ...printSecs.value, [key]: !printSecs.value[key] }
}

async function confirmPrint() {
  const id = song.value?.id
  if (!id) return
  const sections = (Object.keys(printSecs.value) as WorksheetSection[]).filter(
    (k) => printSecs.value[k],
  )
  if (!sections.length) {
    uni.showToast({ title: '请至少选一项', icon: 'none' })
    return
  }
  printing.value = true
  try {
    await openWorksheetPdf(id, sections)
    printOpen.value = false
  } catch (e) {
    uni.showModal({
      title: '生成失败',
      content: e instanceof Error ? e.message : '请稍后重试',
      showCancel: false,
    })
  } finally {
    printing.value = false
  }
}

let controller: SongAudioController | null = null
let setupToken = 0

const playButtonLabel = computed(() => {
  if (playing.value && !singRecording.value) return '暂停'
  if (loadingAudio.value && !audioReady.value) {
    return downloadPct.value > 0 ? `加载中 ${downloadPct.value}%` : '加载音频…'
  }
  if (!audioReady.value) return '点此重试'
  return '听原曲'
})

const lineParts = computed(() =>
  lyrics.value.map((l) => tokenizeLyric(l.en || '', l.keys || [])),
)

const activeLine = computed(() =>
  activeIdx.value >= 0 ? lyrics.value[activeIdx.value] : lyrics.value[0] || null,
)

const activeWordParts = computed(() => {
  const line = activeLine.value
  if (!line) return []
  return tokenizeLyric(line.en || '', line.keys || [])
})

type BlankPart =
  | { type: 'text'; text: string }
  | { type: 'blank'; slotKey: string; answer: string }

type BlankExercise = {
  lineIdx: number
  zh?: string
  enFull: string
  parts: BlankPart[]
  slotKeys: string[]
}

const blankAnswers = ref<Record<string, string>>({})
const blankResults = ref<Record<string, boolean>>({})
const blankChecked = ref(false)
const blankAnswerMap = ref<Record<string, string>>({})

const blankExercises = computed<BlankExercise[]>(() => {
  const vocabBank = new Set(vocab.value.map((v) => (v.en || '').toLowerCase()).filter(Boolean))
  const out: BlankExercise[] = []
  lyrics.value.forEach((line, lineIdx) => {
    const en = line.en || ''
    if (!en.trim()) return
    const keyBank = new Set((line.keys || []).map((k) => k.toLowerCase()))
    const target = keyBank.size ? keyBank : vocabBank
    if (!target.size) return

    const parts: BlankPart[] = []
    const slotKeys: string[] = []
    let blanks = 0
    const re = /([A-Za-z']+)|([^A-Za-z']+)/g
    let m: RegExpExecArray | null
    while ((m = re.exec(en))) {
      if (m[1]) {
        const word = m[1]
        if (target.has(word.toLowerCase()) && blanks < 2) {
          const slotKey = `${lineIdx}-${blanks}`
          parts.push({ type: 'blank', slotKey, answer: word })
          slotKeys.push(slotKey)
          blanks += 1
        } else {
          parts.push({ type: 'text', text: word })
        }
      } else if (m[2]) {
        parts.push({ type: 'text', text: m[2] })
      }
    }
    if (!slotKeys.length) return
    out.push({ lineIdx, zh: line.zh, enFull: en, parts, slotKeys })
  })
  return out
})

const blankTotalCount = computed(() =>
  blankExercises.value.reduce((n, ex) => n + ex.slotKeys.length, 0),
)
const blankCorrectCount = computed(
  () => Object.values(blankResults.value).filter(Boolean).length,
)

function onBlankInput(slotKey: string, e: { detail?: { value?: string } }) {
  blankAnswers.value = {
    ...blankAnswers.value,
    [slotKey]: String(e?.detail?.value ?? ''),
  }
  if (blankChecked.value) {
    blankChecked.value = false
    blankResults.value = {}
  }
}

function checkBlanks() {
  const map: Record<string, string> = {}
  const results: Record<string, boolean> = {}
  for (const ex of blankExercises.value) {
    for (const p of ex.parts) {
      if (p.type !== 'blank') continue
      map[p.slotKey] = p.answer
      const got = (blankAnswers.value[p.slotKey] || '').trim().toLowerCase()
      results[p.slotKey] = got === p.answer.toLowerCase()
    }
  }
  blankAnswerMap.value = map
  blankResults.value = results
  blankChecked.value = true
  const ok = Object.values(results).filter(Boolean).length
  const total = Object.keys(results).length
  uni.showToast({
    title: ok === total ? '全对！' : `对了 ${ok}/${total}`,
    icon: ok === total ? 'success' : 'none',
  })
}

function resetBlanks() {
  blankAnswers.value = {}
  blankResults.value = {}
  blankChecked.value = false
  blankAnswerMap.value = {}
}

function wordIndexInLine(lineIdx: number, partIdx: number) {
  const parts = lineParts.value[lineIdx] || []
  let wi = -1
  for (let i = 0; i <= partIdx; i++) {
    if (parts[i]?.word) wi += 1
  }
  return wi
}

async function loadLyrics(id: string) {
  lyricsError.value = false
  resetBlanks()
  try {
    const content = await loadSongContent(id)
    lyrics.value = content.lyrics || []
    timeline.value = content.timeline || []
    vocab.value = content.vocab || []
    phrases.value = content.phrases || []
  } catch {
    lyrics.value = []
    timeline.value = []
    vocab.value = []
    phrases.value = []
    lyricsError.value = true
  }
}

function retryLyrics() {
  const id = song.value?.id
  if (id) void loadLyrics(id)
}

function activeIndexAt(t: number): number {
  const tl = timeline.value
  if (!tl.length) return -1
  if (t < tl[0].start) return -1
  // 跟唱用「当前已进入的最后一句」，避免句间空隙导致高亮丢失
  let idx = 0
  for (let i = 0; i < tl.length; i++) {
    if (t >= tl[i].start) idx = i
    else break
  }
  return idx
}

function wordIndexAt(lineIdx: number, t: number): number {
  const line = lyrics.value[lineIdx]
  const tl = timeline.value[lineIdx]
  if (!line || !tl) return -1
  const end = tl.end ?? tl.start + 4
  const words = approxWordTimeline(line.en || '', tl.start, end)
  for (let i = 0; i < words.length; i++) {
    if (t >= words[i].t && t < words[i].e) return i
  }
  if (words.length && t >= words[words.length - 1].e) return words.length - 1
  return -1
}

onLoad(async (query) => {
  const ok = await ensureAccess('/pages/songs/player')
  if (!ok) return
  const id = String((query as { id?: string })?.id || '')
  if (!id) return
  const cat = await loadSongCatalog()
  song.value = cat.items.find((x) => x.id === id) || null
  if (!song.value) return
  coverUrl.value = songAssetUrl(song.value.cover)
  audioUrl.value = songAssetUrl(song.value.audio)
  void setupAudio()
  void loadLyrics(id)
})

async function setupAudio() {
  const token = ++setupToken
  controller?.destroy()
  controller = null
  playing.value = false
  audioReady.value = false
  loadingAudio.value = true
  downloadPct.value = 0
  audioErrorMsg.value = ''

  if (!audioUrl.value) {
    loadingAudio.value = false
    audioErrorMsg.value = '音频地址为空'
    return
  }

  try {
    const next = await createSongAudio(audioUrl.value, {
      onProgress: (pct) => {
        if (token !== setupToken) return
        downloadPct.value = pct
      },
      onReady: () => {
        if (token !== setupToken) return
        audioReady.value = true
        loadingAudio.value = false
        downloadPct.value = 100
      },
      onPlay: () => {
        if (token !== setupToken) return
        playing.value = true
        audioReady.value = true
        loadingAudio.value = false
        audioErrorMsg.value = ''
      },
      onPause: () => {
        if (token !== setupToken) return
        playing.value = false
      },
      onStop: () => {
        if (token !== setupToken) return
        playing.value = false
      },
      onEnded: () => {
        if (token !== setupToken) return
        playing.value = false
        activeIdx.value = -1
        activeWordIdx.value = -1
        if (!markedComplete) {
          markedComplete = true
          learning.completeByRoute('songs', {
            pass: true,
            evaluationSource: 'self',
            rawAnswer: { songId: song.value?.id },
          })
          uni.showToast({ title: '本首歌已记入待复核', icon: 'none' })
        }
      },
      onTimeUpdate: (t) => {
        if (token !== setupToken) return
        const li = activeIndexAt(t)
        activeIdx.value = li
        activeWordIdx.value = li >= 0 ? wordIndexAt(li, t) : -1
        if (li >= 0) scrollInto.value = 'L' + li
      },
      onError: (msg) => {
        if (token !== setupToken) return
        playing.value = false
        loadingAudio.value = false
        audioErrorMsg.value = msg
      },
    })
    if (token !== setupToken) {
      next.destroy()
      return
    }
    controller = next
    // 本地文件有时不触发 canplay，主动置就绪
    if (!audioReady.value) {
      audioReady.value = true
      loadingAudio.value = false
      downloadPct.value = 100
    }
  } catch (e) {
    if (token !== setupToken) return
    loadingAudio.value = false
    audioErrorMsg.value = e instanceof Error ? e.message : '音频加载失败'
  }
}

function retryAudio() {
  void setupAudio()
}

function toggle() {
  panel.value = 'sing'
  if (singRecording.value) {
    uni.showToast({ title: '跟唱中，请先结束跟唱', icon: 'none' })
    return
  }
  stopSpeakEnglish()
  if (loadingAudio.value && !audioReady.value) {
    uni.showToast({ title: '音频还在加载，稍等片刻', icon: 'none' })
    return
  }
  if (!controller || !audioReady.value) {
    uni.showToast({ title: '正在重新加载音频', icon: 'none' })
    void setupAudio()
    return
  }
  if (playing.value) {
    controller.pause()
    return
  }
  restoreSongVolume()
  // 下载已完成：此处 play() 在点击同步栈内，真机可出声
  controller.play()
}

function seek(idx: number) {
  if (!timeline.value[idx]) return
  if (!controller || !audioReady.value) {
    uni.showToast({ title: '音频未就绪', icon: 'none' })
    return
  }
  activeIdx.value = idx
  scrollInto.value = 'L' + idx
  controller.seek(timeline.value[idx].start)
  if (!playing.value) controller.play()
}

function replayLine() {
  const idx = currentSingLineIdx()
  if (!timeline.value[idx]) {
    uni.showToast({ title: '本句时间轴缺失', icon: 'none' })
    return
  }
  seek(idx)
}

function onLineTap(idx: number) {
  if (singRecording.value) return
  seek(idx)
}

async function onWordTap(w: { text: string; key: boolean; word: boolean }) {
  if (!w.word) return
  try {
    await speakEnglish(w.text)
  } catch {
    uni.showToast({ title: '发音失败', icon: 'none' })
  }
}

async function speakText(text: string) {
  if (!text) return
  try {
    await speakEnglish(text)
  } catch {
    uni.showToast({ title: '发音失败', icon: 'none' })
  }
}

let blankListenTimer: ReturnType<typeof setTimeout> | null = null
function clearBlankListenTimer() {
  if (blankListenTimer) {
    clearTimeout(blankListenTimer)
    blankListenTimer = null
  }
}

/** 听原句：优先播歌曲该句，失败再 TTS */
function listenBlankLine(lineIdx: number, enFull: string) {
  clearBlankListenTimer()
  stopSpeakEnglish()

  const t = timeline.value[lineIdx]
  if (t && controller && audioReady.value) {
    if (singRecording.value) {
      uni.showToast({ title: '跟唱中，请先结束', icon: 'none' })
      return
    }
    restoreSongVolume()
    activeIdx.value = lineIdx
    controller.seek(t.start)
    if (!playing.value) controller.play()
    if (t.end != null && t.end > t.start) {
      const ms = Math.min(12000, Math.max(600, (t.end - t.start) * 1000 + 120))
      blankListenTimer = setTimeout(() => {
        blankListenTimer = null
        controller?.pause()
      }, ms)
    }
    return
  }

  if (!audioReady.value) {
    uni.showToast({ title: '音频加载中，先用朗读', icon: 'none' })
  }
  void speakText(enFull)
}

onHide(() => {
  clearBlankListenTimer()
  stopSpeakEnglish()
  if (singRecording.value) stopSingAlongMedia()
})

onUnload(() => {
  setupToken += 1
  clearBlankListenTimer()
  stopSpeakEnglish()
  if (singRecording.value) stopSingAlongMedia()
  clearSingAutoStop()
  controller?.destroy()
  controller = null
})
</script>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
}
.loading {
  color: var(--c-muted);
}
.cover-wrap {
  margin: -24rpx -28rpx 8rpx;
  width: calc(100% + 56rpx);
  background: #ffffff;
}
.cover {
  width: 100%;
  display: block;
  border-radius: 0;
  background: #ffffff;
  vertical-align: top;
}
.badge {
  margin-top: 20rpx;
  display: inline-block;
  font-size: 22rpx;
  color: #8a5a00;
  background: var(--c-lemon-soft);
  padding: 6rpx 16rpx;
  border-radius: 999rpx;
  font-weight: 700;
}
.en {
  display: block;
  font-size: 40rpx;
  font-weight: 800;
  color: var(--c-navy);
  margin-top: 12rpx;
}
.zh {
  display: block;
  font-size: 28rpx;
  color: var(--c-muted);
  margin-top: 6rpx;
}
.print-mask {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(20, 30, 48, 0.45);
  display: flex;
  align-items: flex-end;
  justify-content: center;
}
.print-sheet {
  width: 100%;
  box-sizing: border-box;
  background: #fff;
  border-radius: 28rpx 28rpx 0 0;
  padding: 28rpx 28rpx calc(28rpx + env(safe-area-inset-bottom));
}
.print-title {
  display: block;
  font-size: 34rpx;
  font-weight: 900;
  color: var(--c-navy);
}
.print-sub {
  display: block;
  margin: 8rpx 0 20rpx;
  font-size: 22rpx;
  color: var(--c-muted);
  font-weight: 700;
}
.print-opt {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 18rpx 8rpx;
  font-size: 28rpx;
  font-weight: 800;
  color: var(--c-navy);
}
.check {
  width: 40rpx;
  height: 40rpx;
  border-radius: 10rpx;
  border: 2rpx solid #c5d3e4;
  background: #fff;
  color: #fff;
  font-size: 24rpx;
  font-weight: 900;
  display: flex;
  align-items: center;
  justify-content: center;
}
.check.on {
  border-color: #58cc02;
  background: #58cc02;
}
.print-actions {
  display: flex;
  gap: 16rpx;
  margin-top: 12rpx;
}
.panel {
  margin-top: 8rpx;
}
.panel-back {
  display: inline-block;
  margin-bottom: 16rpx;
  font-size: 24rpx;
  font-weight: 800;
  color: #1cb0f6;
}
.follow-tip {
  display: block;
  font-size: 22rpx;
  font-weight: 700;
  color: var(--c-muted);
  margin-bottom: 12rpx;
}
.controls {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  margin: 20rpx 0 16rpx;
}
.controls-row {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  gap: 16rpx;
}
.ctrl-btn {
  flex: 1;
  height: 80rpx;
  min-height: 80rpx;
  line-height: 80rpx;
  margin: 0;
  padding: 0 16rpx;
  border-radius: 999rpx;
  border: 2rpx solid #d7e3f0;
  background: #fff;
  color: var(--c-navy);
  font-size: 26rpx;
  font-weight: 800;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
}
.ctrl-btn::after {
  border: none;
}
.ctrl-btn.primary {
  border-color: #58cc02;
  background: #58cc02;
  color: #fff;
}
.ctrl-btn.primary[disabled] {
  opacity: 0.55;
}
.ctrl-btn.on {
  border-color: #1cb0f6;
  background: #1cb0f6;
  color: #fff;
}
.ctrl-btn.mic {
  border-color: #ff6b6b;
  background: #ff6b6b;
  color: #fff;
}
.ctrl-btn.mic.on {
  border-color: #e53935;
  background: #e53935;
  color: #fff;
}
.ctrl-btn[disabled] {
  opacity: 0.55;
}
.ctrl-btn.ghost-full {
  flex: none;
  width: 100%;
}
.ctrl-btn-hover {
  opacity: 0.88;
  transform: scale(0.98);
}
.sing-hint {
  margin-top: 4rpx;
  font-size: 22rpx;
  font-weight: 700;
  color: #c62828;
  text-align: center;
}
.sing-result {
  margin-top: 8rpx;
  padding: 18rpx 20rpx;
  border-radius: 20rpx;
  background: #fff;
  box-shadow: 0 8rpx 18rpx rgba(39, 54, 79, 0.06);
}
.sing-msg {
  display: block;
  font-size: 26rpx;
  font-weight: 800;
  color: var(--c-navy);
}
.sing-stars {
  margin-top: 8rpx;
  display: flex;
  gap: 6rpx;
}
.star {
  font-size: 28rpx;
}
.sing-heard {
  display: block;
  margin-top: 8rpx;
  font-size: 22rpx;
  color: var(--c-muted);
  font-weight: 700;
}
.progress-wrap {
  margin-top: 4rpx;
}
.progress-track {
  height: 12rpx;
  border-radius: 999rpx;
  background: #e8eef6;
  overflow: hidden;
}
.progress-fill {
  height: 100%;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #7ed957, #58cc02);
}
.progress-txt {
  display: block;
  margin-top: 8rpx;
  font-size: 22rpx;
  font-weight: 700;
  color: var(--c-muted);
  text-align: center;
}
.audio-box {
  margin-bottom: 12rpx;
}
.audio-error {
  display: block;
  font-size: 24rpx;
  font-weight: 700;
  color: var(--c-error);
}
.retry {
  margin-top: 12rpx;
  width: 100%;
}
.now-card {
  background: #fff;
  border-radius: 28rpx;
  padding: 22rpx;
  margin-bottom: 16rpx;
  box-shadow: 0 12rpx 24rpx rgba(39, 54, 79, 0.08);
}
.now-label {
  display: block;
  font-size: 22rpx;
  font-weight: 800;
  color: #c45c00;
  margin-bottom: 10rpx;
}
.now-words {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 10rpx 14rpx;
}
.nw {
  font-size: 34rpx;
  font-weight: 800;
  color: var(--c-navy);
  line-height: 1.55;
  letter-spacing: 1rpx;
  padding: 2rpx 4rpx;
}
.nw.key {
  color: #e11d48;
}
.nw.on {
  background: #fff3bf;
  border-radius: 8rpx;
}
.nw.done {
  opacity: 0.55;
}
.now-zh {
  display: block;
  margin-top: 10rpx;
  font-size: 24rpx;
  color: var(--c-muted);
}
.lyrics-fallback {
  padding: 40rpx;
  border-radius: 24rpx;
  background: #fef2f2;
  color: var(--c-error);
  text-align: center;
}
.lyrics {
  max-height: 46vh;
  background: rgba(255, 255, 255, 0.95);
  border-radius: var(--radius-md);
  padding: 8rpx 12rpx;
  box-sizing: border-box;
}
.line {
  padding: 16rpx 12rpx;
  border-radius: 16rpx;
  margin-bottom: 8rpx;
}
.line.active {
  background: var(--c-primary-soft);
}
.line-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6rpx;
}
.line-idx {
  font-size: 20rpx;
  font-weight: 800;
  color: var(--c-muted);
}
.line-replay {
  font-size: 20rpx;
  font-weight: 800;
  color: #1cb0f6;
}
.en-line {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx 12rpx;
}
.lw {
  font-size: 28rpx;
  color: var(--c-navy);
  font-weight: 700;
  line-height: 1.55;
  letter-spacing: 1rpx;
  padding: 2rpx 2rpx;
}
.lw.key {
  color: #e11d48;
  font-weight: 900;
}
.lw.on {
  background: #ffe566;
  border-radius: 6rpx;
}
.zh-line {
  display: block;
  font-size: 24rpx;
  color: var(--c-muted);
  margin-top: 4rpx;
}
.section {
  display: block;
  font-size: 30rpx;
  font-weight: 900;
}
.phrase-section {
  margin-top: 28rpx;
}
.hint {
  display: block;
  margin: 8rpx 0 16rpx;
  font-size: 22rpx;
  color: var(--c-muted);
  font-weight: 700;
}
.empty {
  padding: 24rpx;
  color: var(--c-muted);
  font-weight: 700;
}
.vocab-row,
.phrase-row {
  background: #fff;
  border-radius: 20rpx;
  padding: 18rpx 20rpx;
  margin-bottom: 12rpx;
  box-shadow: 0 8rpx 18rpx rgba(39, 54, 79, 0.06);
}
.v-en,
.p-en {
  display: block;
  font-size: 30rpx;
  font-weight: 900;
  color: #e11d48;
}
.v-ipa {
  display: block;
  margin-top: 4rpx;
  font-size: 22rpx;
  color: var(--c-muted);
}
.v-zh,
.p-zh,
.blank-zh {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  color: var(--c-navy);
  font-weight: 700;
}
.phrase-group {
  margin-bottom: 18rpx;
}
.g-title {
  display: block;
  margin: 8rpx 0 10rpx;
  font-size: 26rpx;
  font-weight: 900;
  color: #1f6fad;
}
.blank-card {
  background: #fff;
  border-radius: 0;
  padding: 18rpx 20rpx;
  margin-bottom: 14rpx;
  box-shadow: 0 8rpx 18rpx rgba(39, 54, 79, 0.06);
}
.blank-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10rpx;
}
.blank-no {
  font-size: 22rpx;
  font-weight: 800;
  color: var(--c-muted);
}
.blank-listen {
  font-size: 22rpx;
  font-weight: 800;
  color: #1cb0f6;
}
.blank-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8rpx 6rpx;
}
.blank-text {
  font-size: 28rpx;
  font-weight: 800;
  color: var(--c-navy);
  line-height: 1.6;
}
.blank-input {
  min-width: 120rpx;
  max-width: 220rpx;
  height: 56rpx;
  padding: 0 12rpx;
  margin: 0 4rpx;
  border-radius: 12rpx;
  border: 2rpx solid #c5d3e4;
  background: #f7fbff;
  font-size: 26rpx;
  font-weight: 800;
  color: var(--c-navy);
  text-align: center;
}
.blank-input.ok {
  border-color: #58cc02;
  background: #edffe0;
}
.blank-input.bad {
  border-color: #ff6b6b;
  background: #fff0f0;
}
.blank-ans {
  display: block;
  margin-top: 10rpx;
  font-size: 22rpx;
  font-weight: 700;
  color: #c62828;
}
.blank-actions {
  display: flex;
  gap: 16rpx;
  margin-top: 8rpx;
}
.blank-score {
  margin-top: 16rpx;
  text-align: center;
  font-size: 28rpx;
  font-weight: 900;
  color: var(--c-navy);
}
</style>
