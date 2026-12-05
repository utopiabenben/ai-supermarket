<script setup lang="ts">
import { onLaunch } from '@dcloudio/uni-app'
import { usePlatformStore } from '@/stores/platform'

onLaunch(() => {
  const platform = usePlatformStore()
  platform.hydrate()
})
</script>

<style>
/* 少儿产品风：软黏土圆角 + 高饱和点缀，避免硬描边 DIY 感 */
page {
  --c-sky: #7ecbff;
  --c-sky-soft: #d9f1ff;
  --c-grass: #8be07a;
  --c-primary: #2f9bff;
  --c-primary-deep: #1a78e0;
  --c-primary-soft: #e5f4ff;
  --c-duo-green: #58cc02;
  --c-duo-green-deep: #46a302;
  --c-bg: #eef9ff;
  --c-card: #ffffff;
  --c-ink: #27364f;
  --c-navy: #27364f;
  --c-muted: #7a8ba6;
  --c-border: rgba(39, 54, 79, 0.08);
  --c-green: #3dcc70;
  --c-green-soft: #e5fbea;
  --c-orange: #ff9600;
  --c-orange-soft: #fff1db;
  --c-coral: #ff6b6b;
  --c-coral-soft: #ffe8e8;
  --c-lemon: #ffc800;
  --c-lemon-soft: #fff6cc;
  --c-pink: #ff86c4;
  --c-pink-soft: #ffe6f3;
  --c-lilac: #9b87ff;
  --c-lilac-soft: #eee9ff;
  --c-mint: #4ad6c0;
  --c-mint-soft: #e3fbf6;
  --c-error: #ff4b4b;
  --radius-xl: 48rpx;
  --radius-lg: 36rpx;
  --radius-md: 28rpx;
  --radius-sm: 20rpx;
  --shadow-soft: 0 16rpx 40rpx rgba(39, 54, 79, 0.08);
  --shadow-pop: 0 10rpx 0 rgba(39, 54, 79, 0.08);

  font-family: 'PingFang SC', 'Hiragino Sans GB', 'Helvetica Neue', sans-serif;
  color: var(--c-ink);
  background: var(--c-bg);
  font-size: 28rpx;
  line-height: 1.4;
}

button::after {
  border: none;
}

.page {
  min-height: 100vh;
  padding: 24rpx 28rpx 72rpx;
  box-sizing: border-box;
  background:
    radial-gradient(circle at 18% 8%, rgba(255, 200, 0, 0.35) 0 12%, transparent 13%),
    radial-gradient(circle at 86% 4%, rgba(255, 255, 255, 0.85) 0 8%, transparent 9%),
    radial-gradient(circle at 72% 12%, rgba(255, 255, 255, 0.55) 0 5%, transparent 6%),
    linear-gradient(180deg, #8fd4ff 0%, #d7f0ff 32%, #f3fbff 58%, #e8f9d8 100%);
}

.card {
  background: var(--c-card);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-soft);
  padding: 28rpx;
  margin-bottom: 22rpx;
}

.btn-primary {
  background: linear-gradient(180deg, #7ed957 0%, var(--c-duo-green) 55%, var(--c-duo-green-deep) 100%);
  color: #fff;
  border-radius: 999rpx;
  font-size: 32rpx;
  font-weight: 800;
  box-shadow: 0 10rpx 0 var(--c-duo-green-deep);
  letter-spacing: 0.5rpx;
}
.btn-primary:active {
  transform: translateY(6rpx);
  box-shadow: 0 4rpx 0 var(--c-duo-green-deep);
}
.btn-primary[disabled] {
  opacity: 0.55;
  color: #fff;
}

.btn-ghost {
  background: #fff;
  color: var(--c-ink);
  border-radius: 999rpx;
  font-size: 28rpx;
  font-weight: 800;
  box-shadow: var(--shadow-pop);
  border: 2rpx solid rgba(39, 54, 79, 0.08);
}
.btn-ghost:active {
  transform: translateY(4rpx);
  box-shadow: 0 4rpx 0 rgba(39, 54, 79, 0.08);
}

.chip {
  display: inline-block;
  padding: 8rpx 18rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
  font-weight: 800;
  background: var(--c-lemon-soft);
  color: #9a6400;
}
.chip.green {
  background: var(--c-green-soft);
  color: #1f8a45;
}
.chip.gray {
  background: #eef2f7;
  color: var(--c-muted);
}

.h1 {
  display: block;
  font-size: 48rpx;
  font-weight: 900;
  letter-spacing: -1rpx;
  color: var(--c-ink);
  line-height: 1.15;
}
.sub {
  display: block;
  margin-top: 10rpx;
  font-size: 26rpx;
  line-height: 1.5;
  color: var(--c-muted);
  font-weight: 600;
}

.section {
  display: block;
  font-size: 32rpx;
  font-weight: 900;
  color: var(--c-ink);
}
</style>
