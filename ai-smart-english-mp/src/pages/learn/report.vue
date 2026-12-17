<template>
  <view class="page">
    <text class="sub">正在打开学习周报…</text>
  </view>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import { ensureAccess } from '@/utils/guard'

/** 简版学习报告与家长周报同源，统一跳转到周报 */
onShow(async () => {
  const ok = await ensureAccess('/pages/learn/report')
  if (!ok) return
  uni.redirectTo({ url: '/pages/parent/weekly' })
})
</script>
