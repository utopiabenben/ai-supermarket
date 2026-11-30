<template>
  <view class="page">
    <text class="title">歌曲跟唱</text>
    <text class="sub">共 {{ items.length }} 首 · songs-01-30</text>

    <view v-if="error" class="err">{{ error }}</view>

    <view
      v-for="it in items"
      :key="it.id"
      class="row"
      @click="open(it.id)"
    >
      <image class="cover" :src="coverOf(it)" mode="aspectFill" />
      <view class="meta">
        <text class="badge">{{ it.badge }}</text>
        <text class="en">{{ it.titleEn }}</text>
        <text class="zh">{{ it.titleZh }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { ensureAccess } from '@/utils/guard'
import {
  loadSongCatalog,
  songAssetUrl,
  type SongCatalogItem,
} from '@/services/songs'

const items = ref<SongCatalogItem[]>([])
const error = ref('')

onShow(async () => {
  const ok = await ensureAccess('/pages/songs/list')
  if (!ok) return
  try {
    const cat = await loadSongCatalog()
    items.value = cat.items || []
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e)
  }
})

function coverOf(it: SongCatalogItem) {
  return songAssetUrl(it.cover)
}

function open(id: string) {
  uni.navigateTo({ url: `/pages/songs/player?id=${encodeURIComponent(id)}` })
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  padding: 32rpx;
  background: #f4f7fb;
  box-sizing: border-box;
}
.title {
  display: block;
  font-size: 40rpx;
  font-weight: 700;
}
.sub {
  display: block;
  margin: 8rpx 0 24rpx;
  color: #64748b;
  font-size: 24rpx;
}
.err {
  color: #b91c1c;
  font-size: 24rpx;
  margin-bottom: 16rpx;
}
.row {
  display: flex;
  gap: 20rpx;
  background: #fff;
  border-radius: 16rpx;
  padding: 16rpx;
  margin-bottom: 16rpx;
  align-items: center;
}
.cover {
  width: 120rpx;
  height: 120rpx;
  border-radius: 12rpx;
  background: #e2e8f0;
  flex-shrink: 0;
}
.meta {
  flex: 1;
  min-width: 0;
}
.badge {
  display: block;
  font-size: 20rpx;
  color: #2563eb;
  font-weight: 600;
}
.en {
  display: block;
  font-size: 28rpx;
  font-weight: 600;
  color: #0f172a;
  margin-top: 4rpx;
}
.zh {
  display: block;
  font-size: 24rpx;
  color: #64748b;
  margin-top: 4rpx;
}
</style>
