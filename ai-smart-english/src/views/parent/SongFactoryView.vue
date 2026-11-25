<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { fetchSongHealth, fetchSongList, songAdminUrl, songPageUrl, type SongFactoryItem } from '@/services/songFactory'

const router = useRouter()
const online = ref(false)
const err = ref('')
const items = ref<SongFactoryItem[]>([])
const loading = ref(true)
let timer: number | undefined

async function refresh() {
  loading.value = true
  err.value = ''
  try {
    const health = await fetchSongHealth()
    online.value = !!health.ok
    items.value = await fetchSongList()
  } catch (e) {
    online.value = false
    err.value = e instanceof Error ? e.message : String(e)
    items.value = []
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  refresh()
  timer = window.setInterval(refresh, 8000)
})
onUnmounted(() => {
  if (timer) window.clearInterval(timer)
})
</script>

<template>
  <div class="sf-page">
    <header class="sf-top">
      <div>
        <button class="back" type="button" @click="router.push('/parent')">← 家长端</button>
        <h1>歌曲工厂</h1>
        <p>新建歌曲学习页（歌词 + 音频 + 封面 → Whisper 对齐 → 独立跟唱页）</p>
      </div>
      <div class="sf-status" :class="{ on: online }">
        {{ online ? '服务已连接' : '服务未连接' }}
      </div>
    </header>

    <p v-if="err" class="sf-err">
      {{ err }}
      <br />
      请在仓库根目录另开终端运行：
      <code>cd song-factory && ./start.sh</code>
      （或让 WorkBuddy 按 song-factory/WORKBUDDY.md 启动）
    </p>

    <div class="sf-grid">
      <section class="sf-card sf-admin">
        <div class="row">
          <h2>后台新建</h2>
          <button class="button secondary" type="button" :disabled="!online" @click="refresh">刷新</button>
        </div>
        <iframe v-if="online" class="sf-frame" :src="songAdminUrl()" title="歌曲工厂后台" />
        <div v-else class="sf-placeholder">启动 song-factory 后，这里会嵌入后台表单。</div>
      </section>

      <section class="sf-card">
        <h2>已生成独立页</h2>
        <p v-if="loading" class="muted">加载中…</p>
        <ul v-else-if="items.length" class="sf-list">
          <li v-for="it in items" :key="it.id">
            <div>
              <b>{{ it.titleEn }}</b>
              <span v-if="it.titleZh"> · {{ it.titleZh }}</span>
              <div class="muted">{{ it.id }}</div>
            </div>
            <div class="actions">
              <a class="button" :href="songPageUrl(it.id)" target="_blank" rel="noopener">打开学习页</a>
              <button class="button secondary" type="button" @click="router.push(`/child/songs/${it.id}`)">
                孩子端打开
              </button>
            </div>
          </li>
        </ul>
        <p v-else class="muted">还没有歌曲。在左侧后台新建第一首。</p>
      </section>
    </div>
  </div>
</template>

<style scoped>
.sf-page {
  min-height: 100vh;
  padding: 20px 18px 40px;
  background: #f3f7ff;
  color: #1f2a44;
  font-family: 'Nunito', 'Noto Sans SC', system-ui, sans-serif;
}
.sf-top {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: flex-start;
  margin-bottom: 16px;
}
.sf-top h1 {
  margin: 6px 0 4px;
  font-size: 26px;
}
.sf-top p {
  margin: 0;
  color: #5b6b8c;
  font-size: 14px;
}
.back {
  border: 0;
  background: transparent;
  color: #3478f6;
  font-weight: 700;
  cursor: pointer;
  padding: 0;
}
.sf-status {
  padding: 8px 12px;
  border-radius: 999px;
  background: #ffe3e0;
  color: #b42318;
  font-weight: 700;
  font-size: 13px;
  white-space: nowrap;
}
.sf-status.on {
  background: #e3f8ec;
  color: #1b7a45;
}
.sf-err {
  background: #fff4f2;
  border: 1px solid #ffd0c8;
  border-radius: 12px;
  padding: 12px 14px;
  color: #b42318;
  font-size: 13px;
  line-height: 1.5;
  margin-bottom: 14px;
}
.sf-err code {
  background: #fff;
  padding: 2px 6px;
  border-radius: 6px;
}
.sf-grid {
  display: grid;
  grid-template-columns: 1.4fr 0.9fr;
  gap: 14px;
}
@media (max-width: 960px) {
  .sf-grid {
    grid-template-columns: 1fr;
  }
}
.sf-card {
  background: #fff;
  border: 1px solid rgba(52, 120, 246, 0.12);
  border-radius: 16px;
  padding: 14px;
  box-shadow: 0 10px 28px rgba(31, 42, 68, 0.06);
}
.sf-card h2 {
  margin: 0;
  font-size: 17px;
}
.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}
.sf-frame {
  width: 100%;
  height: min(78vh, 860px);
  border: 1px solid #e6edf8;
  border-radius: 12px;
  background: #fffbf3;
}
.sf-placeholder {
  height: 240px;
  display: grid;
  place-items: center;
  color: #5b6b8c;
  background: #f7f9ff;
  border-radius: 12px;
  border: 1px dashed #c9d7f0;
}
.sf-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 10px;
}
.sf-list li {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  align-items: center;
  padding: 10px 12px;
  border: 1px solid #eef2fb;
  border-radius: 12px;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.muted {
  color: #5b6b8c;
  font-size: 13px;
}
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 34px;
  padding: 0 12px;
  border-radius: 10px;
  border: 0;
  background: #3478f6;
  color: #fff;
  font-weight: 700;
  font-size: 13px;
  text-decoration: none;
  cursor: pointer;
}
.button.secondary {
  background: #eef3ff;
  color: #1f2a44;
}
.button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
