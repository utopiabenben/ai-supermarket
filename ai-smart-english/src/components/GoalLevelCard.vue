<script setup lang="ts">
import type { CompetencyProgress, LevelId } from '@/types/learning'

defineProps<{
  current: LevelId
  target: LevelId
  indicators: CompetencyProgress[]
}>()
</script>

<template>
  <section class="goal">
    <div class="row">
      <div>
        <div class="k">当前等级</div>
        <div class="v">{{ current }}</div>
      </div>
      <div>
        <div class="k">目标等级</div>
        <div class="v">{{ target }}</div>
      </div>
    </div>
    <p class="tip">进度只统计已验证指标，不用虚构百分比代替证据。</p>
    <div class="inds">
      <div v-for="i in indicators" :key="i.competencyId" class="ind">
        <span>{{ i.label }}</span>
        <b>{{ i.verified }} / {{ i.total }}</b>
      </div>
    </div>
  </section>
</template>

<style scoped>
.goal {
  background: var(--ai-surface);
  border: 1px solid var(--ai-border);
  border-radius: var(--ai-radius-card);
  padding: 16px;
  box-shadow: var(--ai-shadow-card);
}
.row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 10px;
}
.k {
  font-size: 12px;
  color: var(--ai-muted);
  font-weight: 650;
}
.v {
  margin-top: 4px;
  font-size: 24px;
  font-weight: 800;
  color: var(--ai-primary);
}
.tip {
  margin: 0 0 12px;
  font-size: 12px;
  color: var(--ai-muted);
}
.inds {
  display: grid;
  gap: 8px;
}
.ind {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-top: 1px solid var(--ai-border);
  font-size: 13px;
}
</style>
