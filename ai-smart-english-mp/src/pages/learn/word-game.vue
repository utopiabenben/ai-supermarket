<template>
  <view class="page">
    <view class="head">
      <text class="chip">{{ learning.goal.currentLevel }} · 词汇</text>
      <text class="progress">第 {{ idx + 1 }} / {{ pairs.length }} 组</text>
    </view>

    <view v-if="!finished" class="card game">
      <text class="q">当前目标词：<text class="hl">{{ current.word }}</text>（{{ current.meaning }}）</text>

      <view class="cols">
        <view class="col">
          <view
            v-for="w in roundWords"
            :key="w.id"
            class="opt word"
            :class="{ picked: pickedWord === w.id, done: matched.has(w.id) }"
            @click="pickWord(w.id)"
          >
            {{ w.word }}
          </view>
        </view>
        <view class="col">
          <view
            v-for="p in roundPics"
            :key="p.id"
            class="opt pic"
            :class="{ picked: pickedPic === p.id, done: matched.has(p.id) }"
            @click="pickPic(p.id)"
          >
            <text class="emoji">{{ p.emoji }}</text>
          </view>
        </view>
      </view>

      <text class="fb" :class="{ ok: fbOk }">{{ feedback }}</text>

      <view class="foot">
        <text class="score">已完成 {{ correctCount }} 组</text>
        <button class="btn-primary next" @click="next">
          {{ idx < pairs.length - 1 ? '下一组 →' : '结束 →' }}
        </button>
      </view>
    </view>

    <view v-else class="card result">
      <text class="trophy">⭐</text>
      <text class="h1">练习结束</text>
      <text class="sub">答对 {{ correctCount }} / {{ pairs.length }} 组</text>
      <text class="msg">{{ feedback }}</text>
      <button class="btn-primary" @click="restart">再来一轮</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { WORD_BANK, type WordPair } from '@/data/learning'
import { ensureAccess } from '@/utils/guard'
import { useLearningStore } from '@/stores/learning'

const learning = useLearningStore()
const pairs = computed(() => WORD_BANK[learning.goal.currentLevel] || [])

const idx = ref(0)
const roundWords = ref<WordPair[]>([])
const roundPics = ref<WordPair[]>([])
const pickedWord = ref<string | null>(null)
const pickedPic = ref<string | null>(null)
const matched = ref(new Set<string>())
const correctCount = ref(0)
const finished = ref(false)
const feedback = ref('')
const fbOk = ref(true)

const current = computed(
  () => pairs.value[idx.value] || { id: '', word: '', meaning: '', emoji: '' },
)

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** 每组：目标词 + 2 个干扰项，左右各打乱 */
function buildRound() {
  const all = pairs.value
  const cur = all[idx.value]
  const distractors = shuffle(all.filter((w) => w.id !== cur.id)).slice(0, 2)
  const set = shuffle([cur, ...distractors])
  roundWords.value = shuffle(set)
  roundPics.value = shuffle(set)
  pickedWord.value = null
  pickedPic.value = null
  feedback.value = ''
  matched.value = new Set()
}

function reset() {
  idx.value = 0
  correctCount.value = 0
  finished.value = false
  buildRound()
}

onShow(async () => {
  const ok = await ensureAccess('/pages/learn/word-game')
  if (!ok) return
  reset()
})

function pickWord(id: string) {
  if (matched.value.has(id)) return
  pickedWord.value = id
  tryMatch()
}

function pickPic(id: string) {
  if (matched.value.has(id)) return
  pickedPic.value = id
  tryMatch()
}

function tryMatch() {
  if (!pickedWord.value || !pickedPic.value) return
  const ok = pickedWord.value === pickedPic.value
  fbOk.value = ok
  if (ok) {
    correctCount.value += 1
    feedback.value = '找对了！'
    matched.value = new Set([pickedWord.value])
    pickedWord.value = null
    pickedPic.value = null
  } else {
    feedback.value = '再试试～'
    pickedWord.value = null
    pickedPic.value = null
  }
}

function next() {
  feedback.value = ''
  if (idx.value < pairs.value.length - 1) {
    idx.value += 1
    buildRound()
    return
  }
  finished.value = true
  const pass = correctCount.value >= Math.ceil(pairs.value.length * 0.5)
  feedback.value = pass ? '太棒了，这些单词你都记住啦！' : '再多练一轮就更熟了，加油！'
  learning.completeByRoute('word-game', {
    pass,
    score: correctCount.value,
    evaluationSource: 'rule',
  })
}

function restart() {
  reset()
}
</script>

<style scoped>
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
}
.progress {
  font-size: 26rpx;
  color: var(--c-muted);
}
.game {
  padding: 32rpx 28rpx;
}
.q {
  display: block;
  font-size: 28rpx;
  color: var(--c-muted);
}
.hl {
  font-weight: 800;
  color: var(--c-navy);
}
.cols {
  display: flex;
  gap: 24rpx;
  margin-top: 28rpx;
}
.col {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}
.opt {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 120rpx;
  border-radius: 24rpx;
  background: #f3f7ff;
  border: 3rpx solid var(--c-border);
  transition: transform 0.08s ease, background 0.1s ease;
}
.opt:active {
  transform: scale(0.97);
}
.opt.word {
  font-size: 32rpx;
  font-weight: 800;
  color: var(--c-navy);
}
.opt.pic .emoji {
  font-size: 64rpx;
  line-height: 1;
}
.opt.picked {
  background: #fff6d6;
  border-color: #e6b800;
}
.opt.done {
  background: #e6fff0;
  border-color: #6fdfad;
  opacity: 0.8;
}
.fb {
  display: block;
  margin-top: 24rpx;
  min-height: 40rpx;
  text-align: center;
  font-size: 28rpx;
  font-weight: 700;
  color: var(--c-error);
}
.fb.ok {
  color: #0b5a3a;
}
.foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 20rpx;
}
.score {
  font-size: 26rpx;
  color: var(--c-muted);
}
.next {
  padding: 0 40rpx;
}
.result {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 48rpx 28rpx;
  text-align: center;
}
.trophy {
  font-size: 96rpx;
  line-height: 1;
  margin-bottom: 16rpx;
}
.msg {
  margin-top: 16rpx;
  font-size: 28rpx;
  color: var(--c-muted);
  text-align: center;
  padding: 0 16rpx;
}
</style>
