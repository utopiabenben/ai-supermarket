<template>
  <view class="page">
    <text class="title">家长中心</text>
    <text class="sub">订阅、周报、歌曲工场将逐步从小程序接入中台</text>

    <view class="card">
      <text class="row">账号：{{ platform.displayName || '-' }}</text>
      <text class="row">租户：{{ platform.session?.tenantId || '-' }}</text>
      <text class="row">
        权益数：{{ platform.entitlements.filter((e) => !e.revokedAt).length }}
      </text>
    </view>

    <button class="btn" @click="refresh">刷新权益</button>
  </view>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import { ensureAccess } from '@/utils/guard'
import { usePlatformStore } from '@/stores/platform'

const platform = usePlatformStore()

onShow(async () => {
  await ensureAccess('/pages/parent/parent')
})

async function refresh() {
  await platform.refreshEntitlements()
  uni.showToast({ title: '已刷新', icon: 'success' })
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  padding: 40rpx;
  background: #f8fafc;
  box-sizing: border-box;
}
.title {
  display: block;
  font-size: 40rpx;
  font-weight: 700;
}
.sub {
  display: block;
  margin: 12rpx 0 28rpx;
  font-size: 26rpx;
  color: #64748b;
}
.card {
  background: #fff;
  border-radius: 16rpx;
  padding: 28rpx;
  margin-bottom: 24rpx;
}
.row {
  display: block;
  font-size: 26rpx;
  color: #334155;
  margin-bottom: 12rpx;
}
.btn {
  font-size: 28rpx;
}
</style>
