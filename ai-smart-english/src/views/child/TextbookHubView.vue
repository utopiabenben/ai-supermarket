<script setup lang="ts">
import { useRouter } from 'vue-router'
import AppShell from '@/components/AppShell.vue'
import { useLearningStore } from '@/stores/learning'

const store = useLearningStore()
const router = useRouter()

const cats = [
  { key: 'listen', icon: '🎧', title: '听力练习', path: '/child/listen', desc: '听音跟读、主题听力' },
  { key: 'speak', icon: '🎤', title: '口语练习', path: '/child/speaking', desc: '跟读与开口表达' },
  { key: 'game', icon: '🧩', title: '词汇练习', path: '/child/word-game', desc: '主题核心词巩固' },
]
</script>

<template>
  <AppShell
    mode="child"
    active="textbook"
    title="课本学习"
    :subtitle="store.currentLevelMeta?.textbookLabel || '沪教牛津主题对齐练习'"
    :chip="store.goal.currentLevel"
  >
    <section class="card" style="margin-bottom: 14px">
      <div class="card-title">选择练习分类</div>
      <p class="tiny-note">
        本周主题：{{ store.currentLevelMeta?.weekTheme }} · 任务清单请到顶栏「学习跟踪」
      </p>
      <div class="cat-grid">
        <button
          v-for="c in cats"
          :key="c.key"
          type="button"
          class="cat"
          @click="router.push(c.path)"
        >
          <span>{{ c.icon }}</span>
          <strong>{{ c.title }}</strong>
          <small>{{ c.desc }}</small>
        </button>
      </div>
    </section>
  </AppShell>
</template>

<style scoped>
.cat-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-top: 14px;
}
.cat {
  display: grid;
  gap: 6px;
  text-align: left;
  padding: 16px;
  border-radius: 16px;
  border: 1px solid #e2ebff;
  background: #f5f8ff;
  cursor: pointer;
  font: inherit;
  color: inherit;
}
.cat:hover {
  border-color: #3478f6;
  background: #eaf2ff;
}
.cat span {
  font-size: 26px;
}
.cat strong {
  font-size: 15px;
}
.cat small {
  font-size: 12px;
  color: #7a8aa8;
  line-height: 1.35;
}
@media (max-width: 740px) {
  .cat-grid {
    grid-template-columns: 1fr;
  }
}
</style>
