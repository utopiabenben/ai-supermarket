<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { songPageUrl } from '@/services/songFactory'

const route = useRoute()
const router = useRouter()
const id = computed(() => String(route.params.id || ''))
const src = computed(() => (id.value ? songPageUrl(id.value) : ''))
</script>

<template>
  <div class="player">
    <header class="bar">
      <button type="button" @click="router.push('/child/songs')">← 歌曲列表</button>
      <span>{{ id }}</span>
      <a :href="src" target="_blank" rel="noopener">新窗口打开</a>
    </header>
    <iframe v-if="src" class="frame" :src="src" :title="id" allow="microphone; autoplay" />
  </div>
</template>

<style scoped>
.player {
  position: fixed;
  inset: 0;
  background: #0f1724;
  display: flex;
  flex-direction: column;
  z-index: 50;
}
.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 14px;
  background: rgba(15, 23, 36, 0.92);
  color: #fff;
  font-size: 13px;
}
.bar button,
.bar a {
  color: #9ec1ff;
  background: transparent;
  border: 0;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  text-decoration: none;
}
.frame {
  flex: 1;
  width: 100%;
  border: 0;
  background: #fff;
}
</style>
