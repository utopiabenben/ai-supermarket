<template>
  <view class="page">
    <text class="sub">正在进入课本枢纽…</text>
  </view>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import { ensureAccess } from '@/utils/guard'

/** 旧「学习大厅」与课本枢纽重复，统一跳转到课本枢纽 */
onShow(async () => {
  const ok = await ensureAccess('/pages/learn/learn')
  if (!ok) return
  uni.redirectTo({ url: '/pages/learn/textbook' })
})
</script>
