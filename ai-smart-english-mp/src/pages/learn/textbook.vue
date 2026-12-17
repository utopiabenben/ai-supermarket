<template>
  <view class="page">
    <text class="hello">课本枢纽</text>
    <text class="h1">今天学哪一块？</text>
    <text class="sub">单词 · 词组 · 跟读 · 跟唱 · 打印</text>

    <view class="hub">
      <view class="tile t-word" @tap="go('/pages/learn/word-game')">
        <image class="tile-art" src="/static/library/cards.png" mode="aspectFill" />
        <view class="tile-body">
          <text class="title">单词卡片</text>
          <text class="desc">认一认 · 听一听 · 连连看</text>
        </view>
      </view>
      <view class="tile t-listen" @tap="go('/pages/learn/listen')">
        <view class="tile-body pad">
          <text class="eyebrow">听力</text>
          <text class="title">听力练习</text>
          <text class="desc">听示范，再做小测</text>
        </view>
      </view>
      <view class="tile t-speak" @tap="go('/pages/learn/speaking')">
        <view class="tile-body pad">
          <text class="eyebrow">口语</text>
          <text class="title">跟读评测</text>
          <text class="desc">听示范 · 录音 · 评分</text>
        </view>
      </view>
      <view class="tile t-read" @tap="go('/pages/learn/reader')">
        <view class="tile-body pad">
          <text class="eyebrow">绘本</text>
          <text class="title">绘本阅读</text>
          <text class="desc">真图有声故事书</text>
        </view>
      </view>
    </view>

    <view class="row-card music" @tap="go('/pages/songs/list')">
      <image class="row-ico" src="/static/cartoon/icon-songs.jpg" mode="aspectFill" />
      <view class="row-copy">
        <text class="row-title">歌曲乐园</text>
        <text class="row-sub">跟唱 · 填空 · 伴奏自唱</text>
      </view>
      <text class="row-arrow">›</text>
    </view>

    <view class="row-card plan" @tap="go('/pages/parent/weekly')">
      <image class="row-ico" src="/static/cartoon/icon-week.jpg" mode="aspectFill" />
      <view class="row-copy">
        <text class="row-title">学习周报</text>
        <text class="row-sub">本周进度与复习建议</text>
      </view>
      <text class="row-arrow">›</text>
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
.hello {
  display: block;
  color: #347da6;
  font-weight: 600;
  font-size: 26rpx;
  margin-bottom: 6rpx;
}
.hub {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18rpx;
  margin-top: 28rpx;
}
.tile {
  border-radius: 30rpx;
  overflow: hidden;
  box-shadow: 0 10rpx 20rpx rgba(112, 138, 155, 0.08);
  box-sizing: border-box;
  min-height: 220rpx;
}
.tile:active {
  transform: scale(0.985);
}
.t-word {
  background: #f9e0b5;
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: 42% 1fr;
  min-height: 200rpx;
}
.t-listen {
  background: linear-gradient(160deg, #e4f3fc, #c8e7f8);
}
.t-speak {
  background: linear-gradient(160deg, #fbd4d5, #ffc9c9);
}
.t-read {
  background: linear-gradient(160deg, #eff8e7, #d5efc8);
}
.tile-art {
  width: 100%;
  height: 200rpx;
  display: block;
  background: #fff;
}
.tile-body {
  padding: 22rpx 24rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.tile-body.pad {
  padding: 28rpx 24rpx;
  min-height: 220rpx;
  box-sizing: border-box;
}
.eyebrow {
  display: block;
  font-size: 22rpx;
  font-weight: 650;
  color: #347da6;
  margin-bottom: 8rpx;
}
.title {
  display: block;
  font-size: 30rpx;
  font-weight: 750;
  color: #26394a;
}
.desc {
  display: block;
  margin-top: 8rpx;
  font-size: 22rpx;
  font-weight: 600;
  color: #74879a;
}
.row-card {
  margin-top: 18rpx;
  border-radius: 30rpx;
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 20rpx;
  background: #fff;
  box-shadow: 0 10rpx 20rpx rgba(112, 138, 155, 0.08);
}
.row-card.music {
  background: #fbd4d5;
}
.row-card.plan {
  background: linear-gradient(110deg, #fff5d8, #fff0ad);
}
.row-card:active {
  transform: scale(0.985);
}
.row-ico {
  width: 88rpx;
  height: 88rpx;
  border-radius: 20rpx;
  flex-shrink: 0;
  background: #fff;
}
.row-copy {
  flex: 1;
  min-width: 0;
}
.row-title {
  display: block;
  font-size: 30rpx;
  font-weight: 750;
  color: #26394a;
}
.row-sub {
  display: block;
  margin-top: 6rpx;
  font-size: 24rpx;
  font-weight: 600;
  color: #74879a;
}
.row-arrow {
  color: #8b927e;
  font-size: 44rpx;
  font-weight: 300;
}
</style>
