<template>
  <view class="page">
    <view class="head">
      <text class="h1">歌曲乐园</text>
      <text class="note">🎶</text>
    </view>
    <text class="sub">共 {{ items.length }} 首 · 点封面开始跟唱</text>

    <view v-if="error" class="err">{{ error }}</view>

    <view class="list">
      <view
        v-for="(it, i) in items"
        :key="it.id"
        class="row"
        :class="i % 3 === 0 ? 'tone-a' : i % 3 === 1 ? 'tone-b' : 'tone-c'"
        @click="open(it.id)"
      >
        <image class="cover" :src="coverOf(it)" mode="aspectFill" />
        <view class="meta">
          <text class="badge">{{ it.badge }}</text>
          <text class="en">{{ it.titleEn }}</text>
          <text class="zh">{{ it.titleZh }}</text>
        </view>
        <view class="play">
          <text class="play-ico">▶</text>
        </view>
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
.head {
  display: flex;
  align-items: center;
  gap: 12rpx;
}
.note {
  font-size: 40rpx;
  animation: bob 2.2s ease-in-out infinite;
}
.list {
  margin-top: 28rpx;
}
.err {
  color: var(--c-error);
  font-size: 24rpx;
  font-weight: 700;
  margin-bottom: 16rpx;
}
.row {
  display: flex;
  gap: 18rpx;
  align-items: center;
  border-radius: 28rpx;
  padding: 16rpx;
  margin-bottom: 16rpx;
  box-shadow: 0 12rpx 24rpx rgba(39, 54, 79, 0.08);
}
.tone-a {
  background: linear-gradient(100deg, #fff, #e5f4ff);
}
.tone-b {
  background: linear-gradient(100deg, #fff, #fff6cc);
}
.tone-c {
  background: linear-gradient(100deg, #fff, #ffe8e8);
}
.row:active {
  transform: scale(0.99);
}
.cover {
  width: 128rpx;
  height: 128rpx;
  border-radius: 24rpx;
  background: #e8eef6;
  flex-shrink: 0;
}
.meta {
  flex: 1;
  min-width: 0;
}
.badge {
  display: inline-block;
  font-size: 20rpx;
  font-weight: 800;
  color: #9a6400;
  background: var(--c-lemon-soft);
  padding: 4rpx 14rpx;
  border-radius: 999rpx;
  margin-bottom: 8rpx;
}
.en {
  display: block;
  font-size: 30rpx;
  font-weight: 900;
  color: var(--c-ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.zh {
  display: block;
  margin-top: 6rpx;
  font-size: 24rpx;
  font-weight: 700;
  color: var(--c-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.play {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  background: linear-gradient(180deg, #7ed957, #58cc02);
  box-shadow: 0 8rpx 0 #46a302;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.play-ico {
  font-size: 26rpx;
  color: #fff;
  margin-left: 4rpx;
  font-weight: 900;
}
@keyframes bob {
  0%,
  100% {
    transform: translateY(0) rotate(-6deg);
  }
  50% {
    transform: translateY(-8rpx) rotate(6deg);
  }
}
</style>
