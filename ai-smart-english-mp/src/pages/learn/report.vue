<template>
  <view class="page">
    <text class="chip">学习报告</text>
    <text class="h1">{{ report.weekLabel }}</text>
    <text class="sub">简版进度，详细周报见家长中心</text>

    <view class="card stats">
      <view class="stat">
        <text class="n">{{ report.completedTasks }}</text>
        <text class="l">已完成</text>
      </view>
      <view class="stat">
        <text class="n">{{ report.plannedTasks }}</text>
        <text class="l">计划</text>
      </view>
      <view class="stat">
        <text class="n">{{ report.verifiedSkills }}</text>
        <text class="l">已验证</text>
      </view>
    </view>

    <view class="card">
      <text class="section">薄弱点</text>
      <text v-for="(w, i) in report.weakPoints" :key="i" class="line">· {{ w }}</text>
    </view>

    <view class="card">
      <text class="section">下一步</text>
      <text v-for="(w, i) in report.nextActions" :key="i" class="line">· {{ w }}</text>
    </view>

    <view v-if="learning.assessment" class="card">
      <text class="section">最近测评</text>
      <text class="line">
        {{ learning.assessment.score }}/{{ learning.assessment.maxScore }} · 建议
        {{ learning.assessment.suggestedLevel }}
      </text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { ensureAccess } from '@/utils/guard'
import { useLearningStore } from '@/stores/learning'

const learning = useLearningStore()
const report = computed(() => learning.weeklyReport)

onShow(async () => {
  await ensureAccess('/pages/learn/report')
})
</script>

<style scoped>
.stats {
  display: flex;
  justify-content: space-around;
  text-align: center;
}
.stat .n {
  display: block;
  font-size: 40rpx;
  font-weight: 900;
  color: var(--c-navy);
}
.stat .l {
  display: block;
  font-size: 22rpx;
  color: var(--c-muted);
}
.section {
  display: block;
  margin-bottom: 10rpx;
  font-size: 30rpx;
  font-weight: 800;
  color: var(--c-navy);
}
.line {
  display: block;
  font-size: 26rpx;
  color: var(--c-muted);
  margin-top: 6rpx;
}
</style>
