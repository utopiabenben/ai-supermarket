<template>
  <view class="page">
    <view class="hero">
      <text class="brand">AI Smart English</text>
      <text class="sub">小程序 · SaaS 中台登录</text>
    </view>

    <view class="card">
      <button
        class="btn primary"
        :loading="platform.busy"
        :disabled="platform.busy"
        @click="onWeChat"
      >
        微信登录（占位）
      </button>
      <text class="hint">
        正式环境：wx.login → BFF 换 JWT。当前无 BFF 时会用演示账号登录，并记录 js_code。
      </text>
    </view>

    <view class="card">
      <text class="label">调试：邮箱密码</text>
      <input
        class="input"
        type="text"
        v-model="email"
        placeholder="email"
      />
      <input
        class="input"
        password
        v-model="password"
        placeholder="password"
      />
      <button
        class="btn"
        :loading="platform.busy"
        :disabled="platform.busy"
        @click="onPassword"
      >
        邮箱登录
      </button>
    </view>

    <text v-if="platform.lastError" class="error">{{ platform.lastError }}</text>
    <text v-if="platform.lastWxCode" class="meta">
      最近 wx code: {{ platform.lastWxCode.slice(0, 12) }}…
    </text>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { demoEmail, demoPassword } from '@/services/platform/config'
import { usePlatformStore } from '@/stores/platform'

const platform = usePlatformStore()
const email = ref(demoEmail())
const password = ref(demoPassword())

onShow(() => {
  platform.hydrate()
  if (platform.isLoggedIn) {
    uni.reLaunch({ url: '/pages/home/home' })
  }
})

async function onWeChat() {
  try {
    const r = await platform.loginWeChatOrDemo()
    uni.showToast({
      title: r.mode === 'wechat' ? '微信登录成功' : '已用演示账号登录',
      icon: 'success',
    })
    uni.reLaunch({ url: '/pages/home/home' })
  } catch {
    uni.showToast({ title: '登录失败', icon: 'none' })
  }
}

async function onPassword() {
  try {
    await platform.login(email.value.trim(), password.value)
    uni.showToast({ title: '登录成功', icon: 'success' })
    uni.reLaunch({ url: '/pages/home/home' })
  } catch {
    uni.showToast({ title: '登录失败', icon: 'none' })
  }
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  padding: 48rpx 40rpx;
  background: linear-gradient(165deg, #e8f4ff 0%, #f7fafc 45%, #fff8f0 100%);
  box-sizing: border-box;
}
.hero {
  margin: 48rpx 0 40rpx;
}
.brand {
  display: block;
  font-size: 48rpx;
  font-weight: 700;
  color: #0f2c4c;
  letter-spacing: 1rpx;
}
.sub {
  display: block;
  margin-top: 12rpx;
  font-size: 26rpx;
  color: #5a6b7d;
}
.card {
  background: rgba(255, 255, 255, 0.92);
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 28rpx;
}
.label {
  display: block;
  font-size: 26rpx;
  color: #334155;
  margin-bottom: 16rpx;
}
.input {
  background: #f1f5f9;
  border-radius: 12rpx;
  padding: 20rpx 24rpx;
  margin-bottom: 16rpx;
  font-size: 28rpx;
}
.btn {
  margin-top: 8rpx;
  border-radius: 12rpx;
  font-size: 30rpx;
}
.btn.primary {
  background: #1d4ed8;
  color: #fff;
}
.hint {
  display: block;
  margin-top: 16rpx;
  font-size: 22rpx;
  color: #64748b;
  line-height: 1.5;
}
.error {
  display: block;
  color: #b91c1c;
  font-size: 24rpx;
  margin-top: 12rpx;
}
.meta {
  display: block;
  margin-top: 12rpx;
  font-size: 22rpx;
  color: #94a3b8;
}
</style>
