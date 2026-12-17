<template>
  <view class="page legal">
    <text class="title">{{ doc.title }}</text>
    <text class="meta">更新日期：{{ doc.updatedAt }}</text>
    <view v-for="(sec, i) in doc.sections" :key="i" class="sec">
      <text class="h">{{ sec.heading }}</text>
      <text v-for="(p, j) in sec.body" :key="j" class="p">{{ p }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getLegalDoc, type LegalDoc } from '@/data/legal'

const type = ref('terms')
const doc = computed<LegalDoc>(() => getLegalDoc(type.value))

onLoad((q) => {
  type.value = String(q?.type || 'terms')
  uni.setNavigationBarTitle({ title: doc.value.title })
})
</script>

<style scoped>
.legal {
  padding-bottom: 48rpx;
}
.title {
  display: block;
  font-size: 40rpx;
  font-weight: 900;
  color: var(--c-ink);
}
.meta {
  display: block;
  margin: 12rpx 0 28rpx;
  font-size: 22rpx;
  font-weight: 700;
  color: var(--c-muted);
}
.sec {
  margin-bottom: 28rpx;
}
.h {
  display: block;
  margin-bottom: 10rpx;
  font-size: 28rpx;
  font-weight: 900;
  color: var(--c-navy);
}
.p {
  display: block;
  margin-bottom: 10rpx;
  font-size: 26rpx;
  font-weight: 600;
  color: #44556f;
  line-height: 1.55;
}
</style>
