<script setup lang="ts">
import { ref } from 'vue'
import AppShell from '@/components/AppShell.vue'
import { mockContentProvider } from '@/services/content/mockContent'
import { clearH5pEvents, ingestH5pEvent, listH5pEvents } from '@/services/h5p/poc'
import { cloudSpeechProvider } from '@/services/speech/cloudProvider'
import { localSpeechProvider } from '@/services/speech/localProvider'
import { useLearningStore } from '@/stores/learning'

const store = useLearningStore()
const books = ref<Awaited<ReturnType<typeof mockContentProvider.listLicensedBooks>>>([])
const h5pLog = ref(listH5pEvents())
const speechMsg = ref('')
const apiUrl = import.meta.env.VITE_SPEECH_API_URL || '(未配置)'

async function loadBooks() {
  books.value = await mockContentProvider.listLicensedBooks()
}

function pushH5p() {
  ingestH5pEvent({ contentId: 'h5p_demo', questionId: 'demo_q1', answer: 'cat', correct: true })
  h5pLog.value = listH5pEvents()
}

async function pokeSpeech(kind: 'local' | 'cloud') {
  const provider = kind === 'cloud' ? cloudSpeechProvider : localSpeechProvider
  const res = await provider.assess({
    text: 'Hello',
    childId: store.child.childId,
    transcript: 'hello',
    durationSec: 0.8,
    audioBlob: new Blob([new Uint8Array(2400)], { type: 'audio/webm' }),
  })
  speechMsg.value = `[${provider.name}] ${res.score}分 · ${res.feedback}`
}

loadBooks()
</script>

<template>
  <AppShell mode="parent" active="poc">
    <div class="p-card">
      <div class="p-title">第三方 POC</div>
      <p class="p-sub">H5P / 授权绘本 / 口语通路。原型视觉已切换；此处测集成。</p>
    </div>
    <div class="p-card">
      <div class="p-title">H5P 回传</div>
      <button class="button" type="button" @click="pushH5p">注入事件</button>
      <button class="button secondary" type="button" @click="clearH5pEvents(); h5pLog = []">清空</button>
      <pre style="font-size: 11px; overflow: auto">{{ h5pLog }}</pre>
    </div>
    <div class="p-card">
      <div class="p-title">授权绘本</div>
      <div v-for="b in books" :key="b.contentId" class="p-sub">{{ b.title }} · {{ b.license }}</div>
    </div>
    <div class="p-card">
      <div class="p-title">口语 API</div>
      <p class="p-sub">{{ apiUrl }}</p>
      <button class="button" type="button" @click="pokeSpeech('local')">本地评测</button>
      <button class="button secondary" type="button" @click="pokeSpeech('cloud')">云端代理</button>
      <p class="p-sub">{{ speechMsg }}</p>
      <a class="button light" style="display: block; text-align: center; margin-top: 10px" href="/prototype-preview.html" target="_blank">
        打开原始原型 preview.html
      </a>
    </div>
  </AppShell>
</template>
