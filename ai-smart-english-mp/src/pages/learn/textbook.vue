<template>
  <view class="page">
    <text class="chip">课本枢纽</text>
    <text class="h1">今天学哪一块？</text>
    <text class="sub">听 · 说 · 词，挑一个开始</text>

    <view class="hub">
      <view class="tile t-listen" @click="go('/pages/learn/listen')">
        <text class="ico">🎧</text>
        <text class="title">听力跟读</text>
        <text class="desc">听示范，再做小测</text>
      </view>
      <view class="tile t-speak" @click="go('/pages/learn/speaking')">
        <text class="ico">🎤</text>
        <text class="title">口语跟读</text>
        <text class="desc">听示范 · 录音 · 评测</text>
      </view>
      <view class="tile t-word" @click="go('/pages/learn/word-game')">
        <text class="ico">🧩</text>
        <text class="title">单词连连看</text>
        <text class="desc">词和图对一对</text>
      </view>
      <view class="tile t-read" @click="go('/pages/learn/reader')">
        <text class="ico">📚</text>
        <text class="title">绘本阅读</text>
        <text class="desc">有声小故事</text>
      </view>
    </view>

    <view class="card more">
      <text class="section">更多</text>
      <view class="links">
        <text class="link" @click="go('/pages/learn/assessment')">能力测评</text>
        <text class="link" @click="go('/pages/learn/week-plan')">周计划</text>
        <text class="link" @click="go('/pages/songs/list')">歌曲乐园</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import { ensureAccess } from '@/utils/guard'

onShow(async () => {
  await ensureAccess('/pages/learn/textbook')
})

function go(url: string) {
  uni.navigateTo({ url })
}
</script>

<style scoped>
.hub {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
  margin-top: 28rpx;
}
.tile {
  min-height: 220rpx;
  padding: 24rpx 20rpx;
  border-radius: 28rpx;
  box-shadow: 0 12rpx 24rpx rgba(39, 54, 79, 0.08);
  box-sizing: border-box;
}
.tile:active {
  transform: scale(0.98);
}
.t-listen {
  background: linear-gradient(160deg, #e5f4ff, #b8dcff);
}
.t-speak {
  background: linear-gradient(160deg, #ffe8e8, #ffc9c9);
}
.t-word {
  background: linear-gradient(160deg, #fff6cc, #ffe98a);
}
.t-read {
  background: linear-gradient(160deg, #e5fbea, #c4f5d0);
}
.ico {
  font-size: 48rpx;
  line-height: 1;
}
.title {
  display: block;
  margin-top: 14rpx;
  font-size: 30rpx;
  font-weight: 900;
  color: var(--c-ink);
}
.desc {
  display: block;
  margin-top: 6rpx;
  font-size: 22rpx;
  font-weight: 700;
  color: var(--c-muted);
}
.more {
  margin-top: 22rpx;
}
.links {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 14rpx;
}
.link {
  padding: 12rpx 22rpx;
  border-radius: 999rpx;
  background: #e5f4ff;
  font-size: 24rpx;
  font-weight: 800;
  color: #1f6fad;
}
</style>
