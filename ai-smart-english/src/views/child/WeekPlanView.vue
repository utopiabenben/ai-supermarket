<script setup lang="ts">
import { useRouter } from 'vue-router'
import AppShell from '@/components/AppShell.vue'
import { useLearningStore } from '@/stores/learning'

const store = useLearningStore()
const router = useRouter()

const iconMap: Record<string, string> = {
  listen: '🎧',
  speak: '🎤',
  read: '📖',
  game: '🧩',
  write: '✍️',
  review: '🔁',
  assess: '✅',
}

function start(activityId: string) {
  const a = store.activities.find((x) => x.activityId === activityId)
  if (!a?.routeName) return
  store.setActivityStatus(activityId, 'in_progress')
  router.push({ path: `/child/${a.routeName}`, query: { activityId: a.activityId } })
}

function label(status: string) {
  if (status === 'mastered') return '已掌握'
  if (status === 'completed_unverified') return '待验证'
  if (status === 'needs_review') return '待复核'
  if (status === 'in_progress') return '进行中'
  return '开始 →'
}
</script>

<template>
  <AppShell
    mode="child"
    active="weekly"
    title="学习跟踪 · 学习任务"
    subtitle="功能包：学习任务 + 学习报告。这里看 7 天清单。"
    :chip="`${store.goal.currentLevel} · ${store.currentLevelMeta?.weekTheme || ''}`"
  >
    <section class="card" style="margin-bottom: 14px">
      <div class="card-title">对应课本</div>
      <p class="book-line">
        {{ store.currentLevelMeta?.textbookLabel || store.curriculumTrack?.textbook }}
      </p>
      <p class="tiny-note" style="margin-bottom: 0">
        {{ store.curriculumTrack?.focus }} · 完成任务后对照掌握清单，验证是否真会。
      </p>
    </section>

    <section class="card">
      <div class="card-title" style="margin-bottom: 14px">📅 全部任务</div>
      <div class="day-list">
        <div v-for="a in store.activities" :key="a.activityId" class="day-task">
          <div class="round">{{ iconMap[a.category] || '📘' }}</div>
          <div>
            <strong>Day {{ a.dayIndex }} · {{ a.title }}</strong>
            <small>{{ a.competencyId }} · {{ a.durationMin }} 分钟 · {{ a.status }}</small>
          </div>
          <button
            type="button"
            class="go"
            :class="{ done: a.status === 'mastered' }"
            @click="start(a.activityId)"
          >
            {{ label(a.status) }}
          </button>
        </div>
      </div>
    </section>
  </AppShell>
</template>

<style scoped>
.go {
  border: 0;
  background: transparent;
  cursor: pointer;
}
.book-line {
  margin: 10px 0 6px;
  font-size: 14px;
  font-weight: 700;
  color: #2a3344;
  line-height: 1.4;
}
</style>
