<template>
  <view class="page">
    <text class="chip">🗓 七天闯关</text>
    <text class="h1">{{ learning.goal.currentLevel }} · {{ learning.currentLevelMeta?.weekTheme }}</text>
    <text class="sub">通关后交给家长盖章复核哦</text>

    <view class="card">
      <view
        v-for="a in learning.activities"
        :key="a.activityId"
        class="row"
        @click="open(a)"
      >
        <view class="day">D{{ a.dayIndex }}</view>
        <view class="meta">
          <text class="title">{{ a.title }}</text>
          <text class="status">{{ statusLabel(a.status) }} · {{ a.durationMin }} 分钟</text>
        </view>
        <view class="go-pill"><text>GO</text></view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import { activityRoute } from '@/data/curriculum'
import type { LearningActivity, TaskStatus } from '@/types/learning'
import { ensureAccess } from '@/utils/guard'
import { useLearningStore } from '@/stores/learning'

const learning = useLearningStore()

onShow(async () => {
  await ensureAccess('/pages/learn/week-plan')
})

function statusLabel(s: TaskStatus) {
  const map: Record<TaskStatus, string> = {
    not_started: '未开始',
    in_progress: '进行中',
    completed_unverified: '待复核',
    needs_review: '需再练',
    mastered: '已掌握',
  }
  return map[s]
}

function open(a: LearningActivity) {
  if (a.status === 'not_started') learning.setActivityStatus(a.activityId, 'in_progress')
  uni.navigateTo({ url: activityRoute(a) })
}
</script>

<style scoped>
.row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 22rpx 0;
  border-bottom: 3rpx dashed rgba(43, 58, 85, 0.12);
}
.row:last-child {
  border-bottom: none;
}
.day {
  width: 72rpx;
  height: 72rpx;
  border-radius: 24rpx;
  background: var(--c-lemon);
  color: var(--c-ink);
  border: 4rpx solid var(--c-ink);
  font-size: 22rpx;
  font-weight: 900;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4rpx 0 rgba(43, 58, 85, 0.15);
}
.meta {
  flex: 1;
  min-width: 0;
}
.title {
  display: block;
  font-size: 28rpx;
  font-weight: 900;
  color: var(--c-ink);
}
.status {
  display: block;
  margin-top: 4rpx;
  font-size: 22rpx;
  font-weight: 700;
  color: var(--c-muted);
}
.go-pill {
  padding: 10rpx 16rpx;
  background: #dff0ff;
  border: 3rpx solid var(--c-ink);
  border-radius: 999rpx;
  font-size: 20rpx;
  font-weight: 900;
  color: var(--c-primary-deep);
  box-shadow: 0 3rpx 0 rgba(43, 58, 85, 0.12);
}
</style>
