<template>
  <view class="page">
    <text class="chip">学习周报</text>
    <text class="h1">{{ report.weekLabel }}</text>
    <text class="sub">给家长看的本周证据摘要</text>

    <view class="card stats">
      <view class="stat">
        <text class="n">{{ report.completedTasks }}</text>
        <text class="l">完成</text>
      </view>
      <view class="stat">
        <text class="n">{{ report.plannedTasks }}</text>
        <text class="l">计划</text>
      </view>
      <view class="stat">
        <text class="n">{{ report.verifiedSkills }}</text>
        <text class="l">已验证</text>
      </view>
      <view class="stat">
        <text class="n">{{ learning.pendingReview.length }}</text>
        <text class="l">待复核</text>
      </view>
    </view>

    <view class="card">
      <text class="section">能力维度</text>
      <view v-for="d in learning.progressDims" :key="d.competencyId" class="dim">
        <text class="dim-name">{{ d.label }}</text>
        <text class="dim-val">{{ d.verified }}/{{ d.total }} · {{ d.status }}</text>
      </view>
    </view>

    <view class="card">
      <text class="section">薄弱点</text>
      <text v-for="(w, i) in report.weakPoints" :key="i" class="line">· {{ w }}</text>
    </view>

    <view class="card">
      <text class="section">建议动作</text>
      <text v-for="(w, i) in report.nextActions" :key="i" class="line">· {{ w }}</text>
    </view>

    <view class="card">
      <text class="section">证据说明</text>
      <text v-for="(w, i) in report.evidenceNotes" :key="i" class="line">· {{ w }}</text>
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
  await ensureAccess('/pages/parent/weekly')
})
</script>

<style scoped>
.stats {
  display: flex;
  justify-content: space-between;
  text-align: center;
}
.stat .n {
  display: block;
  font-size: 36rpx;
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
.line,
.dim {
  display: block;
  font-size: 26rpx;
  color: var(--c-muted);
  margin-top: 8rpx;
}
.dim {
  display: flex;
  justify-content: space-between;
}
.dim-name {
  color: var(--c-navy);
  font-weight: 700;
}
</style>
