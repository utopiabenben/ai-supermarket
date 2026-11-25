<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppShell from '@/components/AppShell.vue'
import AudioButton from '@/components/AudioButton.vue'
import { LISTEN_LESSONS } from '@/mock/seed'
import { useLearningStore } from '@/stores/learning'

const store = useLearningStore()
const route = useRoute()
const lineIdx = ref(0)
const selected = ref<string>()
const done = ref(false)
const msg = ref('')

const activity = computed(() => {
  const id = typeof route.query.activityId === 'string' ? route.query.activityId : undefined
  if (id) return store.activities.find((a) => a.activityId === id)
  return store.activities.find((a) => a.routeName === 'listen' && a.status !== 'mastered')
})

const lesson = computed(() => {
  const contentId = activity.value?.contentId
  if (contentId && LISTEN_LESSONS[contentId]) return LISTEN_LESSONS[contentId]
  const first = Object.values(LISTEN_LESSONS).find((l) => l.levelId === store.goal.currentLevel)
  return first ?? LISTEN_LESSONS.listen_l1_hello
})

const hasNext = computed(() => lineIdx.value < lesson.value.lines.length - 1)

watch(
  () => activity.value?.activityId,
  () => {
    lineIdx.value = 0
    selected.value = undefined
    done.value = false
    msg.value = ''
  },
)

function nextLine() {
  if (hasNext.value) lineIdx.value += 1
}

function submit() {
  if (!selected.value || !activity.value) return
  const pass = selected.value === lesson.value.check.correctId
  store.completeActivity(activity.value.activityId, {
    pass,
    score: pass ? 1 : 0,
    questionId: lesson.value.check.questionId,
    rawAnswer: { selected: selected.value, listenedLines: lineIdx.value + 1 },
  })
  done.value = true
  msg.value = pass
    ? '听练完成：已记证据，等待家长复核。'
    : '这题还不太稳：已安排次日巩固。'
}
</script>

<template>
  <AppShell
    mode="child"
    active="listening"
    title="听力乐园"
    :subtitle="`${store.goal.currentLevel} · ${store.currentLevelMeta?.weekTheme || ''}`"
    chip="听后小测"
  >
    <section class="card">
      <div class="card-title" style="margin-bottom: 16px">🎧 {{ lesson.title }}</div>

      <div class="line-panel">
        <div class="line-text">
          <strong>{{ lesson.lines[lineIdx].text }}</strong>
          <span>{{ lesson.lines[lineIdx].hint }}</span>
        </div>
        <div class="line-actions">
          <AudioButton :text-hint="lesson.lines[lineIdx].text" label="播放" />
          <button
            v-if="hasNext"
            class="button secondary next-btn"
            type="button"
            @click="nextLine"
          >
            下一句 →
          </button>
          <span v-else class="line-progress">最后一句</span>
        </div>
        <p class="tiny-note prog">
          第 {{ lineIdx + 1 }} / {{ lesson.lines.length }} 句 · 先听再点下一句
        </p>
      </div>

      <template v-if="!hasNext && !done">
        <div class="sep" />
        <div class="card-title">听后小测</div>
        <p>{{ lesson.check.prompt }}</p>
        <div class="animal-grid" style="margin-top: 12px">
          <button
            v-for="opt in lesson.check.options"
            :key="opt.id"
            type="button"
            class="animal-choice"
            :class="{ chosen: selected === opt.id }"
            @click="selected = opt.id"
          >
            <div style="font-size: 56px">{{ opt.imageEmoji }}</div>
            <div class="en">{{ opt.label }}</div>
          </button>
        </div>
        <button class="button" style="margin-top: 18px; width: 100%" type="button" :disabled="!selected" @click="submit">
          提交
        </button>
      </template>
      <div v-if="done" class="feedback-box" style="margin-top: 16px">{{ msg }}</div>
    </section>
  </AppShell>
</template>

<style scoped>
.line-panel {
  display: grid;
  gap: 14px;
  padding: 18px 16px;
  border-radius: 18px;
  background: #eef5ff;
  border: 1px solid #d7e6ff;
}
.line-text {
  display: grid;
  gap: 6px;
}
.line-text strong {
  font-size: 22px;
  color: #1d355f;
  line-height: 1.35;
}
.line-text span {
  font-size: 14px;
  color: #7a8aa8;
}
.line-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 10px;
}
.next-btn {
  min-height: 44px;
  padding: 0 16px;
}
.line-progress {
  font-size: 13px;
  font-weight: 700;
  color: #5a7ab0;
}
.prog {
  margin: 0;
}
</style>
