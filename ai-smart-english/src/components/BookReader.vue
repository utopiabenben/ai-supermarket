<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import AudioButton from '@/components/AudioButton.vue'
import type { BookContent } from '@/types/learning'

const props = defineProps<{ book: BookContent }>()
const emit = defineEmits<{
  pageChange: [page: number]
  finishPages: []
}>()

const pageIdx = ref(0)
const page = computed(() => props.book.pages[pageIdx.value])

watch(
  () => props.book.contentId,
  () => {
    pageIdx.value = 0
  },
)

function next() {
  if (pageIdx.value < props.book.pages.length - 1) {
    pageIdx.value += 1
    emit('pageChange', pageIdx.value + 1)
    if (pageIdx.value === props.book.pages.length - 1) emit('finishPages')
  }
}

function prev() {
  if (pageIdx.value > 0) {
    pageIdx.value -= 1
    emit('pageChange', pageIdx.value + 1)
  }
}
</script>

<template>
  <section class="reader">
    <div class="meta">
      <span>{{ book.format === 'epub-mock' ? 'EPUB-mock 阅读器' : '图片阅读器' }}</span>
      <span>{{ pageIdx + 1 }} / {{ book.pages.length }}</span>
    </div>
    <div class="art" aria-hidden="true">{{ page.imageHint }}</div>
    <p class="text">{{ page.text }}</p>
    <AudioButton :text-hint="page.text" label="播放" />
    <div class="pager">
      <button type="button" :disabled="pageIdx === 0" @click="prev">上一页</button>
      <button type="button" :disabled="pageIdx >= book.pages.length - 1" @click="next">下一页</button>
    </div>
    <p class="attr">
      {{ book.author }} · {{ book.illustrator }} · {{ book.source }} · {{ book.license }}
    </p>
  </section>
</template>

<style scoped>
.reader {
  background: #fff;
  border: 1px solid var(--ai-border);
  border-radius: var(--ai-radius-card);
  padding: 16px;
  box-shadow: var(--ai-shadow-card);
}
.meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  font-weight: 700;
  color: var(--ai-muted);
  margin-bottom: 8px;
}
.art {
  font-size: 72px;
  text-align: center;
  margin: 8px 0;
}
.text {
  font-size: 24px;
  font-weight: 800;
  text-align: center;
  margin: 0 0 12px;
}
.pager {
  display: flex;
  gap: 10px;
  margin-top: 14px;
}
.pager button {
  flex: 1;
  min-height: 48px;
  border-radius: 12px;
  border: 1.5px solid var(--ai-border);
  background: #fff;
  font-weight: 750;
  cursor: pointer;
}
.pager button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.attr {
  margin: 12px 0 0;
  font-size: 12px;
  color: var(--ai-muted);
  line-height: 1.5;
}
</style>
