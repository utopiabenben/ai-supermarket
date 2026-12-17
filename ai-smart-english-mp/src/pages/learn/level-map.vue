<template>
  <view class="page">
    <text class="chip">成长地图</text>
    <text class="h1">L1 – L8</text>
    <text class="sub">当前 {{ learning.goal.currentLevel }} · 目标 {{ learning.goal.targetLevel }}</text>

    <view class="list">
      <view
        v-for="lv in learning.levels"
        :key="lv.levelId"
        class="card level"
        :class="{ current: lv.levelId === learning.goal.currentLevel, locked: !lv.unlocked }"
        @click="onTap(lv.levelId, lv.unlocked)"
      >
        <view class="head">
          <text class="id" :style="{ color: lv.themeColor }">{{ lv.levelId }}</text>
          <text class="name">{{ lv.name }}</text>
          <text class="badge">{{ lv.unlocked ? (lv.levelId === learning.goal.currentLevel ? '当前' : '已解锁') : '锁定' }}</text>
        </view>
        <text class="theme">{{ lv.weekTheme }}</text>
        <text class="sum">{{ lv.summary }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import type { LevelId } from '@/types/learning'
import { ensureAccess } from '@/utils/guard'
import { useLearningStore } from '@/stores/learning'

const learning = useLearningStore()

onShow(async () => {
  await ensureAccess('/pages/learn/level-map')
})

function onTap(levelId: LevelId, unlocked: boolean) {
  if (!unlocked) {
    uni.showToast({ title: `${levelId} 尚未解锁，请先完成当前等级`, icon: 'none' })
    return
  }
  if (levelId === learning.goal.currentLevel) {
    uni.navigateTo({ url: '/pages/learn/week-plan' })
    return
  }
  uni.showModal({
    title: `切换到 ${levelId}？`,
    content: '将加载该等级的一周学习任务。已解锁等级可以复习。',
    confirmText: '进入',
    success: (res) => {
      if (!res.confirm) return
      const r = learning.switchToLevel(levelId)
      uni.showToast({ title: r.message, icon: 'none' })
      uni.navigateTo({ url: '/pages/learn/week-plan' })
    },
  })
}
</script>

<style scoped>
.list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-top: 20rpx;
}
.level.current {
  border-color: #3478f6;
  box-shadow: 0 8rpx 0 rgba(52, 120, 246, 0.18);
}
.level.locked {
  opacity: 0.55;
}
.head {
  display: flex;
  align-items: center;
  gap: 12rpx;
}
.id {
  font-size: 32rpx;
  font-weight: 900;
}
.name {
  flex: 1;
  font-size: 30rpx;
  font-weight: 800;
  color: var(--c-navy);
}
.badge {
  font-size: 22rpx;
  color: var(--c-muted);
}
.theme {
  display: block;
  margin-top: 10rpx;
  font-size: 26rpx;
  color: #255de6;
}
.sum {
  display: block;
  margin-top: 6rpx;
  font-size: 24rpx;
  color: var(--c-muted);
}
</style>
