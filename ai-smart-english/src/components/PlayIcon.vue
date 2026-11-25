<script setup lang="ts">
defineProps<{
  /** 播放中显示暂停块，平时显示三角播放 */
  playing?: boolean
  size?: number
}>()
</script>

<template>
  <svg
    class="play-icon"
    :width="size || 18"
    :height="size || 18"
    viewBox="0 0 24 24"
    aria-hidden="true"
    focusable="false"
  >
    <path
      v-if="playing"
      fill="currentColor"
      d="M7 5h3.5v14H7V5zm6.5 0H17v14h-3.5V5z"
    />
    <path v-else fill="currentColor" d="M8 5.5v13l11-6.5L8 5.5z" />
  </svg>
</template>
