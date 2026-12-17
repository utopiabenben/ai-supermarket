<template>
  <view class="page login">
    <view class="cloud c1" />
    <view class="cloud c2" />

    <view class="brand-block">
      <text class="brand">AI英语无痛学习库</text>
      <text class="tagline">英语小岛 · 每天一点点</text>
    </view>

    <view class="stage">
      <image class="mascot" src="/static/library/owl.png" mode="aspectFill" />
      <view class="pillars">
        <view class="pillar p1"><text>🎧 听</text></view>
        <view class="pillar p2"><text>🎤 说</text></view>
        <view class="pillar p3"><text>🎵 唱</text></view>
      </view>
    </view>

    <view class="actions">
      <text v-if="platform.lastError" class="error">{{ platform.lastError }}</text>
      <button
        class="btn-primary enter"
        :loading="platform.busy"
        :disabled="platform.busy"
        @click="onWeChat"
      >
        微信一键开始
      </button>
      <button
        v-if="showDemo"
        class="btn-ghost demo"
        :disabled="platform.busy"
        @click="onDemo"
      >
        演示账号登录
      </button>

      <view class="agree-row" @tap="agreed = !agreed">
        <view class="check" :class="{ on: agreed }">{{ agreed ? '✓' : '' }}</view>
        <view class="agree-txt">
          <text class="agree-plain">我已阅读并同意</text>
          <text class="agree-link" @tap.stop="openLegal('terms')">《用户协议》</text>
          <text class="agree-plain">与</text>
          <text class="agree-link" @tap.stop="openLegal('privacy')">《隐私政策》</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { demoLoginEnabled } from '@/services/platform/config'
import { usePlatformStore } from '@/stores/platform'

const platform = usePlatformStore()
const showDemo = computed(() => demoLoginEnabled())
const agreed = ref(false)

onShow(() => {
  platform.hydrate()
  if (platform.isLoggedIn) {
    uni.reLaunch({ url: '/pages/home/home' })
  }
})

function openLegal(type: 'terms' | 'privacy') {
  uni.navigateTo({ url: `/pages/legal/legal?type=${type}` })
}

function ensureAgreed(): boolean {
  if (agreed.value) return true
  uni.showModal({
    title: '请先同意协议',
    content: '登录前请阅读并勾选同意《用户协议》与《隐私政策》。',
    confirmText: '去勾选',
    showCancel: false,
  })
  return false
}

async function onWeChat() {
  if (!ensureAgreed()) return
  try {
    await platform.loginWeChat()
    uni.showToast({ title: '出发啦！', icon: 'success' })
    uni.reLaunch({ url: '/pages/home/home' })
  } catch (e) {
    const msg = e instanceof Error ? e.message : '登录失败，请稍后重试'
    uni.showToast({ title: msg.slice(0, 40), icon: 'none', duration: 2800 })
  }
}

async function onDemo() {
  if (!ensureAgreed()) return
  try {
    await platform.loginDemo()
    uni.showToast({ title: '演示登录成功', icon: 'success' })
    uni.reLaunch({ url: '/pages/home/home' })
  } catch (e) {
    const msg = e instanceof Error ? e.message : '演示登录失败'
    uni.showToast({ title: msg.slice(0, 40), icon: 'none' })
  }
}
</script>

<style scoped>
.login {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}
.cloud {
  position: absolute;
  background: rgba(255, 255, 255, 0.85);
  border-radius: 999rpx;
  z-index: 0;
}
.c1 {
  width: 160rpx;
  height: 56rpx;
  top: 40rpx;
  right: 36rpx;
}
.c2 {
  width: 120rpx;
  height: 44rpx;
  top: 96rpx;
  left: 28rpx;
}
.brand-block {
  position: relative;
  z-index: 1;
  padding-top: 28rpx;
}
.brand {
  display: block;
  font-size: 44rpx;
  font-weight: 750;
  color: var(--c-ink);
  letter-spacing: 0.4rpx;
}
.tagline {
  display: block;
  margin-top: 12rpx;
  font-size: 28rpx;
  font-weight: 650;
  color: #347da6;
}
.stage {
  position: relative;
  z-index: 1;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24rpx 0;
}
.mascot {
  width: 360rpx;
  height: 360rpx;
  border-radius: 48rpx;
  box-shadow: 0 24rpx 48rpx rgba(39, 54, 79, 0.16);
  background: #d9f1ff;
  animation: bob 2.8s ease-in-out infinite;
}
.pillars {
  display: flex;
  gap: 14rpx;
  margin-top: 28rpx;
}
.pillar {
  padding: 14rpx 22rpx;
  border-radius: 999rpx;
  font-size: 26rpx;
  font-weight: 900;
  box-shadow: 0 8rpx 18rpx rgba(39, 54, 79, 0.08);
  background: #fff;
}
.p1 {
  background: #e5f4ff;
}
.p2 {
  background: #fff6cc;
}
.p3 {
  background: #ffe8e8;
}
.actions {
  position: relative;
  z-index: 2;
}
.error {
  display: block;
  margin-bottom: 14rpx;
  text-align: center;
  color: var(--c-error);
  font-size: 24rpx;
  font-weight: 700;
}
.enter {
  width: 100%;
  height: 100rpx;
  line-height: 100rpx;
}
.demo {
  margin-top: 18rpx;
  width: 100%;
}
.agree-row {
  display: flex;
  align-items: flex-start;
  gap: 12rpx;
  margin-top: 22rpx;
  padding: 0 8rpx;
}
.check {
  width: 36rpx;
  height: 36rpx;
  margin-top: 2rpx;
  border-radius: 8rpx;
  border: 3rpx solid #9bb4d0;
  background: #fff;
  color: #fff;
  font-size: 22rpx;
  font-weight: 900;
  line-height: 32rpx;
  text-align: center;
  flex-shrink: 0;
}
.check.on {
  border-color: #58cc02;
  background: #58cc02;
}
.agree-txt {
  flex: 1;
  line-height: 1.5;
}
.agree-plain {
  font-size: 22rpx;
  color: var(--c-muted);
  font-weight: 600;
}
.agree-link {
  font-size: 22rpx;
  color: #1a78e0;
  font-weight: 800;
}
@keyframes bob {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-12rpx);
  }
}
</style>
