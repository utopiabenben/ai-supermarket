<template>
  <view class="page">
    <view class="header">
      <text class="hello">你好，{{ platform.displayName || '学习者' }}</text>
      <text class="tag">{{ entitlementLabel }}</text>
    </view>

    <view class="grid">
      <view class="tile" @click="goSongs">
        <text class="tile-title">歌曲跟唱</text>
        <text class="tile-sub">30 首已上架</text>
      </view>
      <view class="tile soft" @click="goLearn">
        <text class="tile-title">学习大厅</text>
        <text class="tile-sub">听 / 读 / 词游</text>
      </view>
    </view>
    <view class="grid" style="margin-top: 20rpx">
      <view class="tile soft" style="background: #334155" @click="goParent">
        <text class="tile-title">家长中心</text>
        <text class="tile-sub">订阅与周报</text>
      </view>
    </view>

    <view class="card">
      <text class="section">权益</text>
      <view v-if="!platform.entitlements.length" class="empty">
        暂无权益记录（seed 租户订阅后会出现）
      </view>
      <view
        v-for="e in platform.entitlements"
        :key="e.id"
        class="ent-row"
      >
        <text class="code">{{ e.code }}</text>
        <text class="status">{{ e.revokedAt ? '已撤销' : '有效' }}</text>
      </view>
    </view>

    <button class="logout" @click="onLogout">退出登录</button>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { ensureAccess } from '@/utils/guard'
import { usePlatformStore } from '@/stores/platform'

const platform = usePlatformStore()

const entitlementLabel = computed(() => {
  if (!platform.isLoggedIn) return '未登录'
  if (platform.hasLearning) return '学习权益可用'
  return '无学习权益'
})

onShow(async () => {
  const ok = await ensureAccess('/pages/home/home')
  if (!ok) return
  await platform.refreshEntitlements()
})

function goSongs() {
  uni.navigateTo({ url: '/pages/songs/list' })
}

function goLearn() {
  uni.navigateTo({ url: '/pages/learn/learn' })
}

function goParent() {
  uni.navigateTo({ url: '/pages/parent/parent' })
}

function onLogout() {
  platform.logout()
  uni.reLaunch({ url: '/pages/login/login' })
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  padding: 40rpx;
  background: #f4f7fb;
  box-sizing: border-box;
}
.header {
  margin-bottom: 36rpx;
}
.hello {
  display: block;
  font-size: 40rpx;
  font-weight: 700;
  color: #0f172a;
}
.tag {
  display: inline-block;
  margin-top: 12rpx;
  padding: 6rpx 16rpx;
  font-size: 22rpx;
  color: #1d4ed8;
  background: #dbeafe;
  border-radius: 999rpx;
}
.grid {
  display: flex;
  gap: 20rpx;
  margin-bottom: 28rpx;
}
.tile {
  flex: 1;
  background: #1d4ed8;
  color: #fff;
  border-radius: 20rpx;
  padding: 28rpx 24rpx;
}
.tile.soft {
  background: #0f766e;
}
.tile-title {
  display: block;
  font-size: 30rpx;
  font-weight: 600;
}
.tile-sub {
  display: block;
  margin-top: 8rpx;
  font-size: 22rpx;
  opacity: 0.85;
}
.card {
  background: #fff;
  border-radius: 20rpx;
  padding: 28rpx;
}
.section {
  display: block;
  font-size: 28rpx;
  font-weight: 600;
  margin-bottom: 16rpx;
  color: #334155;
}
.empty {
  font-size: 24rpx;
  color: #94a3b8;
}
.ent-row {
  display: flex;
  justify-content: space-between;
  padding: 12rpx 0;
  border-top: 1px solid #f1f5f9;
  font-size: 26rpx;
}
.code {
  color: #0f172a;
}
.status {
  color: #64748b;
}
.logout {
  margin-top: 40rpx;
  font-size: 28rpx;
}
</style>
