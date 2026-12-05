<template>
  <view class="page home">
    <!-- 顶部问候 + 成就条（Babilala / Duo 式） -->
    <view class="topbar">
      <view class="greet">
        <text class="hi">嗨，{{ displayName }}</text>
        <text class="brand">英语小岛</text>
      </view>
      <view class="stats">
        <view class="stat s-star">
          <text class="stat-ico">⭐</text>
          <text class="stat-n">{{ starCount }}</text>
        </view>
        <view class="stat s-fire">
          <text class="stat-ico">🔥</text>
          <text class="stat-n">{{ streakDays }}</text>
        </view>
      </view>
    </view>

    <!-- 主英雄区：IP + 气泡 + 继续学习（口语剧场 / 伴鱼主入口） -->
    <view class="hero-scene">
      <image class="mascot" src="/static/cartoon/mascot-owl.jpg" mode="aspectFill" />
      <view class="hero-side">
        <view class="bubble">
          <text class="bubble-txt">{{ bubbleText }}</text>
        </view>
        <view class="level-bar">
          <view class="level-meta">
            <text class="lv">{{ learning.goal.currentLevel }}</text>
            <text class="theme">{{ learning.currentLevelMeta?.weekTheme || '冒险周' }}</text>
          </view>
          <view class="bar-track">
            <view class="bar-fill" :style="{ width: progressPct + '%' }" />
          </view>
          <text class="bar-hint">本周进度 {{ doneCount }}/{{ totalCount }}</text>
        </view>
        <button class="btn-primary continue" @click="openPrimary">
          {{ primaryCta }}
        </button>
      </view>
    </view>

    <!-- 今日主课大卡 -->
    <view v-if="today" class="mission" @click="openToday">
      <view class="mission-left">
        <text class="mission-kicker">今日任务</text>
        <text class="mission-title">{{ today.title }}</text>
        <text class="mission-meta">约 {{ today.durationMin }} 分钟 · {{ statusLabel(today.status) }}</text>
      </view>
      <view class="mission-go">
        <text class="mission-go-txt">开始</text>
      </view>
    </view>

    <!-- 玩法岛：横向大卡（伴鱼岛屿分区） -->
    <view class="sec-head">
      <text class="section">玩法岛</text>
      <text class="sec-sub">点一张卡片开玩</text>
    </view>
    <view class="islands">
      <view
        v-for="m in modules.slice(0, 3)"
        :key="m.path"
        class="island"
        :class="m.tone"
        @click="go(m.path)"
      >
        <image class="island-art" :src="m.icon" mode="aspectFill" />
        <text class="island-title">{{ m.name }}</text>
        <text class="island-sub">{{ m.desc }}</text>
      </view>
    </view>

    <!-- 快捷入口 2×2 -->
    <view class="sec-head">
      <text class="section">快捷入口</text>
    </view>
    <view class="quick">
      <view class="qcard q-blue" @click="go('/pages/learn/assessment')">
        <image class="q-ico" src="/static/cartoon/icon-assess.jpg" mode="aspectFill" />
        <view class="q-copy">
          <text class="q-title">能力测评</text>
          <text class="q-sub">找起点</text>
        </view>
      </view>
      <view class="qcard q-green" @click="go('/pages/learn/week-plan')">
        <image class="q-ico" src="/static/cartoon/icon-week.jpg" mode="aspectFill" />
        <view class="q-copy">
          <text class="q-title">周计划</text>
          <text class="q-sub">七天闯关</text>
        </view>
      </view>
      <view class="qcard q-yellow" @click="go('/pages/learn/textbook')">
        <image class="q-ico" src="/static/cartoon/icon-learn.jpg" mode="aspectFill" />
        <view class="q-copy">
          <text class="q-title">课本枢纽</text>
          <text class="q-sub">听说词绘本</text>
        </view>
      </view>
      <view class="qcard q-lilac" @click="go('/pages/learn/level-map')">
        <image class="q-ico" src="/static/cartoon/icon-map.jpg" mode="aspectFill" />
        <view class="q-copy">
          <text class="q-title">成长地图</text>
          <text class="q-sub">L1–L8</text>
        </view>
      </view>
    </view>

    <!-- 家长入口（次级） -->
    <view class="parent-row" @click="go('/pages/parent/parent')">
      <image class="parent-ico" src="/static/cartoon/icon-parent.jpg" mode="aspectFill" />
      <view class="parent-copy">
        <text class="parent-title">家长小屋</text>
        <text class="parent-sub">复核 · 升等 · 订阅</text>
      </view>
      <text class="parent-arrow">›</text>
    </view>

    <view class="vip-row">
      <text class="vip-label">学习权益</text>
      <text class="chip" :class="platform.hasLearning ? 'green' : 'gray'">
        {{ platform.hasLearning ? '已开通' : '未开通' }}
      </text>
    </view>

    <text class="logout" @click="onLogout">退出登录</text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { activityRoute } from '@/data/curriculum'
import type { TaskStatus } from '@/types/learning'
import { ensureAccess } from '@/utils/guard'
import { useLearningStore } from '@/stores/learning'
import { usePlatformStore } from '@/stores/platform'

const platform = usePlatformStore()
const learning = useLearningStore()

const modules = [
  {
    path: '/pages/songs/list',
    name: '歌曲乐园',
    desc: '30 首儿歌跟唱',
    icon: '/static/cartoon/icon-songs.jpg',
    tone: 'coral',
  },
  {
    path: '/pages/learn/week-plan',
    name: '周计划岛',
    desc: '每天一小关',
    icon: '/static/cartoon/icon-week.jpg',
    tone: 'green',
  },
  {
    path: '/pages/learn/level-map',
    name: '成长地图',
    desc: 'L1 到 L8',
    icon: '/static/cartoon/icon-map.jpg',
    tone: 'lilac',
  },
  {
    path: '/pages/learn/textbook',
    name: '课本枢纽',
    desc: '听说词绘本',
    icon: '/static/cartoon/icon-learn.jpg',
    tone: 'lemon',
  },
]

const displayName = computed(() => {
  const raw = (platform.displayName || '').trim()
  const cleaned = raw
    .replace(/^(演示租户|Demo\s*Tenant)\s*\S*/i, '')
    .replace(/\b(Admin|Owner)\b/i, '')
    .trim()
  return cleaned || learning.child.nick || '小朋友'
})

const today = computed(() => learning.todayActivity)
const totalCount = computed(() => learning.activities.length || 7)
const doneCount = computed(
  () => learning.activities.filter((a) => a.status === 'mastered' || a.status === 'completed_unverified').length,
)
const progressPct = computed(() => {
  if (!totalCount.value) return 8
  return Math.max(8, Math.round((doneCount.value / totalCount.value) * 100))
})
const starCount = computed(() => learning.activities.filter((a) => a.status === 'mastered').length)
const streakDays = computed(() => {
  const set = new Set(
    learning.activities
      .filter((a) => a.status !== 'not_started')
      .map((a) => a.dayIndex),
  )
  return Math.max(1, set.size)
})
const bubbleText = computed(() => {
  if (!today.value) return '今天也来小岛玩一会儿吧！'
  if (today.value.status === 'mastered') return '今天任务完成啦，去玩一首歌？'
  if (today.value.status === 'in_progress') return '继续刚才的任务吧～'
  return '准备好了吗？我们开始今日任务！'
})
const primaryCta = computed(() => {
  if (!today.value) return '去学习大厅'
  if (today.value.status === 'mastered') return '去歌曲乐园'
  if (today.value.status === 'in_progress') return '继续学习'
  return '开始今日任务'
})

onShow(async () => {
  const ok = await ensureAccess('/pages/home/home')
  if (!ok) return
  await platform.refreshEntitlements()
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

function openToday() {
  const a = today.value
  if (!a) return
  if (a.status === 'not_started') learning.setActivityStatus(a.activityId, 'in_progress')
  uni.navigateTo({ url: activityRoute(a) })
}

function openPrimary() {
  const a = today.value
  if (!a || a.status === 'mastered') {
    go(a?.status === 'mastered' ? '/pages/songs/list' : '/pages/learn/textbook')
    return
  }
  openToday()
}

function go(url: string) {
  uni.navigateTo({ url })
}

function onLogout() {
  uni.showModal({
    title: '退出登录',
    content: '确定要退出当前账号吗？',
    confirmText: '退出',
    confirmColor: '#ff4b4b',
    success: (res) => {
      if (!res.confirm) return
      platform.logout()
      uni.reLaunch({ url: '/pages/login/login' })
    },
  })
}
</script>

<style scoped>
.topbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 20rpx;
}
.hi {
  display: block;
  font-size: 26rpx;
  font-weight: 700;
  color: #1f6fad;
}
.brand {
  display: block;
  margin-top: 4rpx;
  font-size: 44rpx;
  font-weight: 900;
  color: var(--c-ink);
  letter-spacing: -1rpx;
}
.stats {
  display: flex;
  gap: 10rpx;
}
.stat {
  display: flex;
  align-items: center;
  gap: 6rpx;
  padding: 10rpx 16rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 8rpx 20rpx rgba(39, 54, 79, 0.08);
}
.s-star {
  background: #fff6cc;
}
.s-fire {
  background: #ffe8e0;
}
.stat-ico {
  font-size: 24rpx;
}
.stat-n {
  font-size: 24rpx;
  font-weight: 900;
  color: var(--c-ink);
}

.hero-scene {
  display: flex;
  gap: 18rpx;
  padding: 20rpx;
  margin-bottom: 22rpx;
  background: rgba(255, 255, 255, 0.92);
  border-radius: 40rpx;
  box-shadow: 0 18rpx 40rpx rgba(39, 54, 79, 0.1);
}
.mascot {
  width: 220rpx;
  height: 260rpx;
  border-radius: 32rpx;
  flex-shrink: 0;
  background: #d9f1ff;
}
.hero-side {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.bubble {
  position: relative;
  padding: 16rpx 18rpx;
  background: #e5f4ff;
  border-radius: 24rpx;
}
.bubble::after {
  content: '';
  position: absolute;
  left: -10rpx;
  top: 28rpx;
  width: 0;
  height: 0;
  border-top: 10rpx solid transparent;
  border-bottom: 10rpx solid transparent;
  border-right: 12rpx solid #e5f4ff;
}
.bubble-txt {
  font-size: 24rpx;
  font-weight: 700;
  color: #1f6fad;
  line-height: 1.4;
}
.level-bar {
  margin: 14rpx 0 12rpx;
}
.level-meta {
  display: flex;
  align-items: baseline;
  gap: 10rpx;
  margin-bottom: 8rpx;
}
.lv {
  font-size: 28rpx;
  font-weight: 900;
  color: var(--c-ink);
}
.theme {
  font-size: 22rpx;
  font-weight: 700;
  color: var(--c-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.bar-track {
  height: 16rpx;
  border-radius: 999rpx;
  background: #e8eef6;
  overflow: hidden;
}
.bar-fill {
  height: 100%;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #7ed957, #58cc02);
}
.bar-hint {
  display: block;
  margin-top: 8rpx;
  font-size: 20rpx;
  font-weight: 700;
  color: var(--c-muted);
}
.continue {
  width: 100%;
  height: 72rpx;
  line-height: 72rpx;
  font-size: 28rpx;
  margin: 0;
  padding: 0;
}

.mission {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 28rpx;
  margin-bottom: 28rpx;
  border-radius: 36rpx;
  background: linear-gradient(135deg, #ff9f43 0%, #ff6b6b 100%);
  box-shadow: 0 16rpx 32rpx rgba(255, 107, 107, 0.28);
  color: #fff;
}
.mission-left {
  flex: 1;
  min-width: 0;
}
.mission-kicker {
  display: block;
  font-size: 22rpx;
  font-weight: 800;
  opacity: 0.9;
}
.mission-title {
  display: block;
  margin-top: 8rpx;
  font-size: 34rpx;
  font-weight: 900;
}
.mission-meta {
  display: block;
  margin-top: 8rpx;
  font-size: 22rpx;
  font-weight: 700;
  opacity: 0.92;
}
.mission-go {
  padding: 16rpx 28rpx;
  background: #fff;
  border-radius: 999rpx;
  box-shadow: 0 6rpx 0 rgba(0, 0, 0, 0.12);
}
.mission-go-txt {
  font-size: 26rpx;
  font-weight: 900;
  color: #e85d2a;
}

.sec-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin: 8rpx 0 16rpx;
}
.sec-sub {
  font-size: 22rpx;
  font-weight: 700;
  color: var(--c-muted);
}

.islands {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14rpx;
  margin-bottom: 28rpx;
}
.island {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 0 0 16rpx;
  border-radius: 28rpx;
  box-sizing: border-box;
  overflow: hidden;
  box-shadow: 0 14rpx 28rpx rgba(39, 54, 79, 0.1);
}
.island.coral {
  background: linear-gradient(160deg, #ffe8e8, #ffc9c9);
}
.island.green {
  background: linear-gradient(160deg, #e5fbea, #c4f5d0);
}
.island.lilac {
  background: linear-gradient(160deg, #eee9ff, #d9d0ff);
}
.island.lemon {
  background: linear-gradient(160deg, #fff6cc, #ffe98a);
}
.island-art {
  width: 100%;
  height: 210rpx;
  display: block;
  background: #fff;
}
.island-title {
  display: block;
  margin-top: 12rpx;
  padding: 0 12rpx;
  font-size: 26rpx;
  font-weight: 900;
  color: var(--c-ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.island-sub {
  display: block;
  margin-top: 4rpx;
  padding: 0 12rpx;
  font-size: 20rpx;
  font-weight: 700;
  color: var(--c-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.quick {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
  margin-bottom: 20rpx;
}
.qcard {
  display: flex;
  align-items: center;
  gap: 14rpx;
  padding: 18rpx;
  border-radius: 28rpx;
  box-shadow: 0 12rpx 24rpx rgba(39, 54, 79, 0.08);
  background: #fff;
}
.qcard:active {
  transform: scale(0.98);
}
.q-blue {
  background: linear-gradient(135deg, #fff, #e5f4ff);
}
.q-green {
  background: linear-gradient(135deg, #fff, #e5fbea);
}
.q-yellow {
  background: linear-gradient(135deg, #fff, #fff6cc);
}
.q-lilac {
  background: linear-gradient(135deg, #fff, #eee9ff);
}
.q-ico {
  width: 72rpx;
  height: 72rpx;
  border-radius: 20rpx;
  flex-shrink: 0;
}
.q-title {
  display: block;
  font-size: 26rpx;
  font-weight: 900;
  color: var(--c-ink);
}
.q-sub {
  display: block;
  margin-top: 4rpx;
  font-size: 20rpx;
  font-weight: 700;
  color: var(--c-muted);
}

.parent-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 18rpx 20rpx;
  margin-bottom: 16rpx;
  background: linear-gradient(120deg, #e3fbf6, #fff);
  border-radius: 28rpx;
  box-shadow: 0 12rpx 24rpx rgba(39, 54, 79, 0.08);
}
.parent-ico {
  width: 72rpx;
  height: 72rpx;
  border-radius: 20rpx;
}
.parent-copy {
  flex: 1;
}
.parent-title {
  display: block;
  font-size: 28rpx;
  font-weight: 900;
}
.parent-sub {
  display: block;
  margin-top: 4rpx;
  font-size: 22rpx;
  font-weight: 700;
  color: var(--c-muted);
}
.parent-arrow {
  font-size: 40rpx;
  color: #b7c4d8;
  font-weight: 300;
}

.vip-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8rpx 4rpx 4rpx;
}
.vip-label {
  font-size: 24rpx;
  font-weight: 800;
  color: var(--c-muted);
}
.logout {
  display: block;
  margin-top: 18rpx;
  text-align: center;
  font-size: 24rpx;
  font-weight: 700;
  color: var(--c-muted);
}
</style>
