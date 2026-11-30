<template>
  <view class="page">
    <text class="title">学习大厅</text>
    <text class="sub">后续接入听 / 读 / 词游 / 口语（录音评测）</text>

    <view class="list">
      <view class="item" v-for="item in items" :key="item">
        <text>{{ item }}</text>
        <text class="soon">即将接入</text>
      </view>
    </view>

    <view class="gate" v-if="gateStrict && !platform.hasLearning">
      <text>严格挡门已开启：需要 learning.basic 权益</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import { gateStrict as gateStrictFn } from '@/services/platform/config'
import { ensureAccess } from '@/utils/guard'
import { usePlatformStore } from '@/stores/platform'

const platform = usePlatformStore()
const gateStrict = gateStrictFn()
const items = ['听力跟读', '绘本阅读', '单词游戏', '口语评测']

onShow(async () => {
  await ensureAccess('/pages/learn/learn')
})
</script>

<style scoped>
.page {
  min-height: 100vh;
  padding: 40rpx;
  background: #fff;
  box-sizing: border-box;
}
.title {
  display: block;
  font-size: 40rpx;
  font-weight: 700;
  color: #0f172a;
}
.sub {
  display: block;
  margin: 12rpx 0 32rpx;
  font-size: 26rpx;
  color: #64748b;
}
.list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}
.item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 28rpx 24rpx;
  background: #f8fafc;
  border-radius: 16rpx;
  font-size: 28rpx;
}
.soon {
  font-size: 22rpx;
  color: #94a3b8;
}
.gate {
  margin-top: 32rpx;
  padding: 20rpx;
  background: #fef2f2;
  color: #b91c1c;
  border-radius: 12rpx;
  font-size: 24rpx;
}
</style>
