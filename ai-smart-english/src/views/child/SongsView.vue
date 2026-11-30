<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppShell from '@/components/AppShell.vue'
import { fetchSongHealth, fetchSongList, type SongFactoryItem } from '@/services/songFactory'

const router = useRouter()
const items = ref<SongFactoryItem[]>([])
const err = ref('')
const loading = ref(true)

onMounted(async () => {
  try {
    await fetchSongHealth()
    items.value = await fetchSongList()
  } catch (e) {
    err.value = e instanceof Error ? e.message : String(e)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <AppShell mode="child" active="songs" title="歌曲跟唱" subtitle="英语超市产品 · 歌曲工厂学习页">
    <section class="card">
      <div class="card-title" style="margin-bottom: 12px">🎵 歌曲学习页</div>
      <p v-if="loading" class="tiny-note">加载中…</p>
      <p v-else-if="err" class="tiny-note" style="color: #b42318">
        {{ err }}
        <br />
        请先启动歌曲工厂服务（<code>song-factory/./start.sh</code>），家长端也可进入「歌曲工厂」管理。
      </p>
      <template v-else>
        <p class="tiny-note" style="margin-bottom: 12px">
          共 {{ items.length }} 首（含 songs-01-30 上架曲目）
        </p>
        <div class="song-grid">
          <button
            v-for="it in items"
            :key="it.id"
            type="button"
            class="song-card"
            @click="router.push(`/child/songs/${it.id}`)"
          >
            <img
              v-if="it.coverUrl"
              class="cover"
              :src="`/sf${it.coverUrl}`"
              :alt="it.titleEn || it.id"
            />
            <div class="meta">
              <em v-if="it.badge">{{ it.badge }}</em>
              <strong>{{ it.titleEn || it.id }}</strong>
              <span>{{ it.titleZh || '点击开始跟唱' }}</span>
            </div>
          </button>
          <p v-if="!items.length" class="tiny-note">还没有歌曲，让家长在「歌曲工厂」新建吧。</p>
        </div>
      </template>
    </section>
  </AppShell>
</template>

<style scoped>
.song-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 12px;
}
.song-card {
  text-align: left;
  border: 1px solid #e6edf8;
  background: linear-gradient(180deg, #fff, #f7faff);
  border-radius: 16px;
  padding: 12px;
  cursor: pointer;
  display: grid;
  grid-template-columns: 72px 1fr;
  gap: 12px;
  align-items: center;
}
.song-card .cover {
  width: 72px;
  height: 72px;
  object-fit: cover;
  border-radius: 12px;
  background: #eef3fb;
}
.song-card .meta {
  display: grid;
  gap: 4px;
}
.song-card em {
  font-style: normal;
  font-size: 11px;
  color: #3478f6;
  font-weight: 600;
}
.song-card strong {
  font-size: 15px;
  color: #1f2a44;
}
.song-card span {
  font-size: 13px;
  color: #5b6b8c;
}
.song-card:hover {
  border-color: #9dbcf5;
  box-shadow: 0 8px 20px rgba(52, 120, 246, 0.12);
}
</style>
