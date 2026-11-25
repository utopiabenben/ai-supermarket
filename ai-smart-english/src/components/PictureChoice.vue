<script setup lang="ts">
defineProps<{
  options: { id: string; label: string; imageEmoji: string }[]
  selected?: string
  answered?: boolean
}>()

defineEmits<{
  select: [id: string]
}>()
</script>

<template>
  <div class="choices" role="listbox">
    <button
      v-for="opt in options"
      :key="opt.id"
      type="button"
      class="opt"
      role="option"
      :aria-selected="selected === opt.id"
      :class="{ on: selected === opt.id }"
      :disabled="answered"
      @click="$emit('select', opt.id)"
    >
      <span class="emoji" aria-hidden="true">{{ opt.imageEmoji }}</span>
      <span class="lab">{{ opt.label }}</span>
    </button>
  </div>
</template>

<style scoped>
.choices {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
.opt {
  min-height: 110px;
  border-radius: 18px;
  border: 2px solid var(--ai-border);
  background: #fff;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.opt.on {
  border-color: var(--ai-primary);
  box-shadow: 0 0 0 4px rgba(52, 120, 246, 0.12);
}
.emoji {
  font-size: 36px;
  line-height: 1;
}
.lab {
  font-size: 14px;
  font-weight: 700;
}
@media (max-width: 700px) {
  .choices {
    grid-template-columns: 1fr;
  }
}
</style>
