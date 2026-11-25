<script setup lang="ts">
import type { WeeklyReport } from '@/types/learning'

defineProps<{ report: WeeklyReport }>()
</script>

<template>
  <section class="sum">
    <h3>{{ report.weekLabel }}</h3>
    <div class="metrics">
      <div>
        <span>执行足迹</span>
        <b>{{ report.completedTasks }} / {{ report.plannedTasks }}</b>
      </div>
      <div>
        <span>能力证据</span>
        <b>{{ report.verifiedSkills }} 项已累计</b>
      </div>
    </div>
    <h4>薄弱点</h4>
    <ul>
      <li v-for="w in report.weakPoints" :key="w">{{ w }}</li>
    </ul>
    <h4>下周建议</h4>
    <ul>
      <li v-for="n in report.nextActions" :key="n">{{ n }}</li>
    </ul>
    <h4>说明</h4>
    <ul>
      <li v-for="e in report.evidenceNotes" :key="e">{{ e }}</li>
    </ul>
  </section>
</template>

<style scoped>
.sum {
  background: var(--ai-surface);
  border: 1px solid var(--ai-border);
  border-radius: var(--ai-radius-card);
  padding: 16px;
  box-shadow: var(--ai-shadow-card);
}
h3 {
  margin: 0 0 12px;
  font-size: 18px;
}
h4 {
  margin: 14px 0 6px;
  font-size: 13px;
  color: var(--ai-muted);
}
.metrics {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.metrics div {
  background: var(--ai-bg);
  border-radius: 14px;
  padding: 12px;
}
.metrics span {
  display: block;
  font-size: 12px;
  color: var(--ai-muted);
}
.metrics b {
  display: block;
  margin-top: 4px;
  font-size: 16px;
}
ul {
  margin: 0;
  padding-left: 18px;
  color: var(--ai-heading);
  font-size: 13px;
  line-height: 1.55;
}
</style>
