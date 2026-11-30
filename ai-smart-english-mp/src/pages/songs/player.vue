<template>
  <view class="page">
    <view v-if="!song" class="loading">加载中…</view>
    <template v-else>
      <image class="cover" :src="coverUrl" mode="aspectFill" />
      <text class="badge">{{ song.badge }}</text>
      <text class="en">{{ song.titleEn }}</text>
      <text class="zh">{{ song.titleZh }}</text>

      <view class="controls">
        <button class="btn" @click="toggle">{{ playing ? '暂停' : '播放' }}</button>
      </view>

      <scroll-view scroll-y class="lyrics">
        <view
          v-for="(line, idx) in lyrics"
          :key="idx"
          class="line"
          :class="{ active: idx === activeIdx }"
          @click="seek(idx)"
        >
          <text class="en-line">{{ line.en }}</text>
          <text class="zh-line">{{ line.zh }}</text>
        </view>
      </scroll-view>
    </template>
  </view>
</template>

<script setup lang="ts">
import { onUnload, onLoad } from '@dcloudio/uni-app'
import { ref } from 'vue'
import {
  loadSongCatalog,
  loadSongContent,
  songAssetUrl,
  type SongCatalogItem,
} from '@/services/songs'

const song = ref<SongCatalogItem | null>(null)
const lyrics = ref<Array<{ en: string; zh?: string }>>([])
const timeline = ref<Array<{ start: number; end?: number | null }>>([])
const coverUrl = ref('')
const audioUrl = ref('')
const playing = ref(false)
const activeIdx = ref(-1)

let audio: UniApp.InnerAudioContext | null = null

onLoad(async (query) => {
  const id = String((query as { id?: string })?.id || '')
  if (!id) return
  const cat = await loadSongCatalog()
  song.value = cat.items.find((x) => x.id === id) || null
  if (!song.value) return
  coverUrl.value = songAssetUrl(song.value.cover)
  audioUrl.value = songAssetUrl(song.value.audio)

  try {
    const content = await loadSongContent(id)
    lyrics.value = content.lyrics || []
    timeline.value = content.timeline || []
  } catch {
    lyrics.value = []
  }

  audio = uni.createInnerAudioContext()
  audio.src = audioUrl.value
  audio.obeyMuteSwitch = false
  audio.onPlay(() => {
    playing.value = true
  })
  audio.onPause(() => {
    playing.value = false
  })
  audio.onStop(() => {
    playing.value = false
  })
  audio.onEnded(() => {
    playing.value = false
    activeIdx.value = -1
  })
  audio.onTimeUpdate(() => {
    const t = audio?.currentTime || 0
    let idx = -1
    for (let i = 0; i < timeline.value.length; i++) {
      const start = timeline.value[i].start
      const end = timeline.value[i].end ?? start + 4
      if (t >= start && t < end) {
        idx = i
        break
      }
    }
    activeIdx.value = idx
  })
})

onUnload(() => {
  audio?.stop()
  audio?.destroy()
  audio = null
})

function toggle() {
  if (!audio) return
  if (playing.value) audio.pause()
  else audio.play()
}

function seek(idx: number) {
  if (!audio || !timeline.value[idx]) return
  audio.seek(timeline.value[idx].start)
  if (!playing.value) audio.play()
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  padding: 32rpx;
  background: #fffbf3;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
}
.loading {
  color: #64748b;
}
.cover {
  width: 100%;
  height: 360rpx;
  border-radius: 20rpx;
  background: #e2e8f0;
}
.badge {
  margin-top: 20rpx;
  font-size: 22rpx;
  color: #2563eb;
  font-weight: 600;
}
.en {
  display: block;
  font-size: 36rpx;
  font-weight: 700;
  margin-top: 8rpx;
}
.zh {
  display: block;
  font-size: 26rpx;
  color: #64748b;
  margin-top: 6rpx;
}
.controls {
  margin: 24rpx 0;
}
.btn {
  background: #df3a26;
  color: #fff;
  border-radius: 999rpx;
  font-size: 28rpx;
}
.lyrics {
  flex: 1;
  max-height: 52vh;
}
.line {
  padding: 16rpx 12rpx;
  border-radius: 12rpx;
  margin-bottom: 8rpx;
}
.line.active {
  background: rgba(27, 150, 213, 0.12);
}
.en-line {
  display: block;
  font-size: 28rpx;
  color: #2b3138;
}
.zh-line {
  display: block;
  font-size: 24rpx;
  color: #7a848d;
  margin-top: 4rpx;
}
</style>
