<script setup lang="ts">
defineProps<{
  state: 'success' | 'retry' | 'encourage' | 'tired' | 'info'
  message: string
}>()
</script>

<template>
  <div class="mascot" :data-state="state" role="status">
    <span class="fox" aria-hidden="true">🦊</span>
    <p>{{ message }}</p>
  </div>
</template>

<style scoped>
.mascot {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  background: #fff;
  border: 1px solid var(--ai-border);
  border-radius: 16px;
  padding: 12px 14px;
  box-shadow: var(--ai-shadow-card);
}
.fox {
  font-size: 28px;
  line-height: 1;
}
p {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.45;
  color: var(--ai-heading);
}
.mascot[data-state='success'] {
  border-color: rgba(56, 185, 120, 0.45);
  background: #f2fbf6;
}
.mascot[data-state='retry'] {
  border-color: rgba(255, 181, 67, 0.55);
  background: #fff9ef;
}
.mascot[data-state='tired'] {
  border-color: rgba(147, 119, 239, 0.4);
  background: #f7f3ff;
}
</style>
