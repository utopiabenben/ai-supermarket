<script setup lang="ts">
import type { TaskStatus } from '@/types/learning'

const props = defineProps<{ status: TaskStatus }>()

const map: Record<TaskStatus, { label: string; tone: string }> = {
  not_started: { label: '未开始', tone: 'muted' },
  in_progress: { label: '进行中', tone: 'primary' },
  completed_unverified: { label: '已完成待验证', tone: 'warn' },
  mastered: { label: '已掌握', tone: 'ok' },
  needs_review: { label: '待复核', tone: 'bad' },
}
</script>

<template>
  <span class="st" :data-tone="map[props.status].tone">{{ map[props.status].label }}</span>
</template>

<style scoped>
.st {
  display: inline-flex;
  align-items: center;
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 750;
}
.st[data-tone='muted'] {
  background: #eef2f8;
  color: var(--ai-muted);
}
.st[data-tone='primary'] {
  background: #e8f0ff;
  color: var(--ai-primary);
}
.st[data-tone='warn'] {
  background: #fff4d8;
  color: #a27600;
}
.st[data-tone='ok'] {
  background: #e5f8ee;
  color: var(--ai-success);
}
.st[data-tone='bad'] {
  background: #ffe8ea;
  color: var(--ai-error);
}
</style>
