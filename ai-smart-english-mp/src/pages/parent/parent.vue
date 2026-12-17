<template>
  <view class="page">
    <text class="hello">英语测评 · 家长中心</text>
    <text class="h1">认知测评</text>
    <text class="sub">家长英语认知 · 复核盖章 · 升等订阅</text>

    <view class="card profile">
      <view class="row">
        <text class="label">账号</text>
        <text class="value">{{ displayName }}</text>
      </view>
      <view class="row">
        <text class="label">当前等级</text>
        <text class="value accent">{{ learning.goal.currentLevel }}</text>
      </view>
      <view class="row">
        <text class="label">会员状态</text>
        <text class="chip" :class="platform.hasLearning ? 'green' : 'gray'">
          {{ platform.hasLearning ? '有效' : '未订阅' }}
        </text>
      </view>
    </view>

    <view class="card">
      <view class="card-head">
        <text class="section">待盖章复核</text>
        <text class="count">{{ learning.pendingReview.length }}</text>
      </view>
      <view v-if="!learning.pendingReview.length" class="empty">暂无待复核任务</view>
      <view v-for="a in learning.pendingReview" :key="a.activityId" class="review-row">
        <view class="meta">
          <text class="title">{{ a.title }}</text>
          <text class="hint">{{ a.status === 'needs_review' ? '需再练' : '待确认掌握' }}</text>
        </view>
        <view class="acts">
          <button class="mini ok" @click="verify(a.activityId, true)">通过</button>
          <button class="mini no" @click="verify(a.activityId, false)">重练</button>
        </view>
      </view>
    </view>

    <view class="card">
      <text class="section">升等</text>
      <text class="hint block">
        各能力约 60% 已验证后可升级。当前可申请：{{ learning.canProposeUpgrade ? '是' : '否' }}
      </text>
      <button class="btn-primary" :disabled="!learning.canProposeUpgrade" @click="upgrade">
        确认升等
      </button>
    </view>

    <view class="card">
      <text class="section">学员信息</text>
      <view class="row">
        <text class="label">昵称</text>
        <input
          class="nick-input"
          type="text"
          maxlength="12"
          :value="learning.child.nick"
          placeholder="给孩子起个昵称"
          @input="onNickInput"
        />
      </view>
      <text class="pay-hint">用于首页问候与学习周报展示</text>
    </view>

    <view class="card">
      <text class="section">订阅服务</text>
      <view v-if="!activeEntitlements.length" class="empty">暂未开通学习权益</view>
      <view v-for="e in activeEntitlements" :key="e.id" class="ent-row">
        <view class="dot" />
        <text class="ent-name">{{ entitlementName(e.code) }}</text>
        <text class="ent-status">有效</text>
      </view>
      <button class="btn-primary pay" :loading="paying" @click="onCheckout">
        {{ platform.hasLearning ? '续费学习权益' : '开通学习权益' }}
      </button>
      <text class="pay-hint">开通后可使用歌曲乐园、测评与全部课程</text>
    </view>

    <button class="btn-ghost nav" @click="goWeekly">查看学习周报</button>
    <button class="btn-ghost nav" @click="refresh">刷新订阅状态</button>

    <view class="legal-links">
      <text class="legal-link" @tap="openLegal('terms')">用户协议</text>
      <text class="legal-sep">·</text>
      <text class="legal-link" @tap="openLegal('privacy')">隐私政策</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { checkoutAndActivate } from '@/services/platform/billing'
import { ensureAccess } from '@/utils/guard'
import { entitlementName } from '@/utils/labels'
import { useLearningStore } from '@/stores/learning'
import { usePlatformStore } from '@/stores/platform'

const platform = usePlatformStore()
const learning = useLearningStore()
const paying = ref(false)

const displayName = computed(() => {
  const raw = (platform.displayName || '').trim()
  const cleaned = raw
    .replace(/^(演示租户|Demo\s*Tenant)\s*\S*/i, '')
    .replace(/\b(Admin|Owner)\b/i, '')
    .trim()
  return cleaned || '家长'
})

const activeEntitlements = computed(() => platform.entitlements.filter((e) => !e.revokedAt))

onShow(async () => {
  await ensureAccess('/pages/parent/parent')
  await platform.refreshEntitlements()
})

function verify(activityId: string, approve: boolean) {
  learning.parentVerifyActivity(activityId, approve)
  uni.showToast({ title: approve ? '已确认掌握' : '已安排重练', icon: 'none' })
}

function upgrade() {
  const r = learning.confirmLevelUpgrade()
  uni.showToast({ title: r.message, icon: 'none', duration: 2500 })
}

function goWeekly() {
  uni.navigateTo({ url: '/pages/parent/weekly' })
}

function openLegal(type: 'terms' | 'privacy') {
  uni.navigateTo({ url: `/pages/legal/legal?type=${type}` })
}

function onNickInput(e: { detail?: { value?: string } }) {
  const nick = String(e?.detail?.value ?? '').trim() || '小朋友'
  learning.setChildNick(nick)
}

async function refresh() {
  await platform.refreshEntitlements()
  if (platform.lastError) {
    uni.showModal({
      title: '刷新失败',
      content: platform.lastError.slice(0, 120),
      showCancel: false,
    })
    return
  }
  uni.showToast({
    title: platform.hasLearning ? '会员有效' : '仍未订阅',
    icon: platform.hasLearning ? 'success' : 'none',
  })
}

async function onCheckout() {
  paying.value = true
  try {
    const r = await checkoutAndActivate()
    await platform.refreshEntitlements()
    if (r.ok && platform.hasLearning) {
      uni.showModal({
        title: '开通成功',
        content: r.message + '\n现在可以返回首页进入歌曲乐园。',
        showCancel: false,
        confirmText: '好的',
      })
      return
    }
    uni.showModal({
      title: r.ok ? '请刷新状态' : '开通未完成',
      content: r.message,
      showCancel: false,
      confirmText: '知道了',
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : '支付失败'
    uni.showModal({
      title: '订阅失败',
      content: msg,
      showCancel: false,
      confirmText: '知道了',
    })
  } finally {
    paying.value = false
  }
}
</script>

<style scoped>
.hello {
  display: block;
  color: #347da6;
  font-weight: 600;
  font-size: 26rpx;
  margin-bottom: 6rpx;
}
.profile .row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx 0;
}
.profile .row + .row {
  border-top: 3rpx dashed rgba(43, 58, 85, 0.12);
}
.label {
  font-size: 26rpx;
  font-weight: 700;
  color: var(--c-muted);
}
.value {
  font-size: 28rpx;
  font-weight: 800;
  color: var(--c-ink);
}
.value.accent {
  color: var(--c-primary-deep);
}
.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8rpx;
}
.count {
  min-width: 44rpx;
  height: 44rpx;
  padding: 0 14rpx;
  border-radius: 999rpx;
  background: var(--c-lemon-soft);
  color: #9a6400;
  font-size: 22rpx;
  font-weight: 900;
  text-align: center;
  line-height: 44rpx;
}
.empty,
.hint,
.pay-hint {
  font-size: 24rpx;
  font-weight: 700;
  color: var(--c-muted);
}
.hint.block {
  display: block;
  margin: 10rpx 0 20rpx;
}
.pay-hint {
  display: block;
  margin-top: 14rpx;
}
.review-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 18rpx 0;
  border-top: 3rpx dashed rgba(43, 58, 85, 0.12);
}
.meta {
  flex: 1;
  min-width: 0;
}
.title {
  display: block;
  font-size: 28rpx;
  font-weight: 800;
  color: var(--c-ink);
}
.acts {
  display: flex;
  gap: 10rpx;
}
.mini {
  margin: 0;
  padding: 0 22rpx;
  height: 60rpx;
  line-height: 60rpx;
  font-size: 22rpx;
  font-weight: 900;
  border-radius: 999rpx;
}
.mini.ok {
  background: var(--c-green-soft);
  color: #1f8a45;
}
.mini.no {
  background: var(--c-coral-soft);
  color: #b42318;
}
.ent-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 16rpx 0;
  border-top: 3rpx dashed rgba(43, 58, 85, 0.12);
}
.dot {
  width: 14rpx;
  height: 14rpx;
  border-radius: 50%;
  background: var(--c-duo-green);
}
.ent-name {
  flex: 1;
  font-size: 28rpx;
  font-weight: 800;
  color: var(--c-ink);
}
.ent-status {
  font-size: 22rpx;
  font-weight: 900;
  color: #1f8a45;
  background: var(--c-green-soft);
  border-radius: 999rpx;
  padding: 4rpx 14rpx;
}
.nick-input {
  flex: 1;
  text-align: right;
  font-size: 28rpx;
  font-weight: 800;
  color: var(--c-ink);
  min-height: 48rpx;
}
.pay,
.nav {
  margin-top: 16rpx;
  width: 100%;
}
.legal-links {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12rpx;
  margin-top: 28rpx;
  padding-bottom: 12rpx;
}
.legal-link {
  font-size: 22rpx;
  font-weight: 700;
  color: #1a78e0;
}
.legal-sep {
  font-size: 22rpx;
  color: var(--c-muted);
}
</style>
