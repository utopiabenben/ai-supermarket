<template>
  <view class="page">
    <text class="h1">学习大厅</text>
    <text class="sub">选一个玩法，开始今天的练习</text>

    <view class="list">
      <view
        v-for="m in modules"
        :key="m.path"
        class="item"
        :class="m.tone"
        @click="open(m.path)"
      >
        <image v-if="m.icon" class="art" :src="m.icon" mode="aspectFill" />
        <view v-else class="ico-wrap">
          <text class="ico">{{ m.emoji }}</text>
        </view>
        <view class="meta">
          <text class="name">{{ m.name }}</text>
          <text class="desc">{{ m.desc }}</text>
        </view>
        <text class="go">›</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import { ensureAccess } from '@/utils/guard'

const modules = [
  { path: '/pages/learn/textbook', icon: '', emoji: '📖', name: '课本枢纽', desc: '听 · 说 · 词 · 绘本', tone: 'blue' },
  { path: '/pages/learn/assessment', icon: '/static/cartoon/icon-assess.jpg', emoji: '✅', name: '能力测评', desc: '找起点，生成一周任务', tone: 'blue' },
  { path: '/pages/learn/week-plan', icon: '/static/cartoon/icon-week.jpg', emoji: '📅', name: '7 天周计划', desc: '按天闯关听读玩说', tone: 'green' },
  { path: '/pages/learn/level-map', icon: '/static/cartoon/icon-map.jpg', emoji: '🗺️', name: '成长地图', desc: 'L1–L8 小岛进度', tone: 'lilac' },
  { path: '/pages/learn/report', icon: '', emoji: '📊', name: '学习报告', desc: '本周星星与建议', tone: 'sand' },
  { path: '/pages/learn/word-game', icon: '', emoji: '🧩', name: '单词连连看', desc: '把单词和图片连起来', tone: 'blue' },
  { path: '/pages/learn/listen', icon: '', emoji: '🎧', name: '听力跟读', desc: '听示范，再做小测', tone: 'green' },
  { path: '/pages/learn/reader', icon: '', emoji: '📚', name: '绘本阅读', desc: '有声小故事', tone: 'sand' },
  { path: '/pages/learn/speaking', icon: '', emoji: '🎤', name: '口语跟读', desc: '听示范 · 录音 · 评测', tone: 'coral' },
  { path: '/pages/songs/list', icon: '/static/cartoon/icon-songs.jpg', emoji: '🎵', name: '歌曲跟唱', desc: '30 首经典儿歌', tone: 'coral' },
]

onShow(async () => {
  await ensureAccess('/pages/learn/learn')
})

function open(path: string) {
  uni.navigateTo({ url: path })
}
</script>

<style scoped>
.list {
  margin-top: 28rpx;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}
.item {
  display: flex;
  align-items: center;
  gap: 18rpx;
  padding: 18rpx 20rpx;
  border-radius: 28rpx;
  box-shadow: 0 12rpx 24rpx rgba(39, 54, 79, 0.08);
  background: #fff;
}
.item:active {
  transform: scale(0.99);
}
.item.blue {
  background: linear-gradient(100deg, #fff 35%, #e5f4ff);
}
.item.green {
  background: linear-gradient(100deg, #fff 35%, #e5fbea);
}
.item.lilac {
  background: linear-gradient(100deg, #fff 35%, #eee9ff);
}
.item.sand {
  background: linear-gradient(100deg, #fff 35%, #fff6cc);
}
.item.coral {
  background: linear-gradient(100deg, #fff 35%, #ffe8e8);
}
.art {
  width: 88rpx;
  height: 88rpx;
  border-radius: 24rpx;
  flex-shrink: 0;
}
.ico-wrap {
  width: 88rpx;
  height: 88rpx;
  border-radius: 24rpx;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 6rpx 14rpx rgba(39, 54, 79, 0.06);
}
.ico {
  font-size: 40rpx;
  line-height: 1;
}
.meta {
  flex: 1;
  min-width: 0;
}
.name {
  display: block;
  font-size: 30rpx;
  font-weight: 900;
  color: var(--c-ink);
}
.desc {
  display: block;
  margin-top: 6rpx;
  font-size: 24rpx;
  font-weight: 700;
  color: var(--c-muted);
}
.go {
  font-size: 40rpx;
  color: #b7c4d8;
  font-weight: 300;
}
</style>
