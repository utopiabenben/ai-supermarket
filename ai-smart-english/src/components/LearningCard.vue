<script setup lang="ts">
import LearningStatus from './LearningStatus.vue'
import type { LearningActivity } from '@/types/learning'

defineProps<{
  activity: LearningActivity
}>()

defineEmits<{
  start: []
}>()
</script>

<template>
  <article class="card">
    <div class="top">
      <span class="cat">{{ activity.category }}</span>
      <LearningStatus :status="activity.status" />
    </div>
    <h3>{{ activity.title }}</h3>
    <p>约 {{ activity.durationMin }} 分钟 · {{ activity.competencyId }} · {{ activity.levelId }}</p>
    <button class="go" type="button" @click="$emit('start')">开始</button>
  </article>
</template>

<style scoped>
.card {
  background: var(--ai-surface);
  border: 1px solid var(--ai-border);
  border-radius: var(--ai-radius-card);
  box-shadow: var(--ai-shadow-card);
  padding: 16px;
}
.top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}
.cat {
  font-size: 11px;
  font-weight: 750;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ai-accent-purple);
}
h3 {
  margin: 0 0 6px;
  font-size: 18px;
  font-weight: 750;
}
p {
  margin: 0 0 14px;
  font-size: 13px;
  color: var(--ai-muted);
}
.go {
  width: 100%;
  min-height: 48px;
  border: 0;
  border-radius: var(--ai-radius-control);
  background: var(--ai-primary);
  color: #fff;
  font-weight: 750;
  cursor: pointer;
}
.go:hover {
  background: var(--ai-primary-hover);
}
</style>
