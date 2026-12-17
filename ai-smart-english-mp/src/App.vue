<script setup lang="ts">
import { onLaunch } from '@dcloudio/uni-app'
import { usePlatformStore } from '@/stores/platform'
import { setupPrivacyListeners } from '@/utils/privacy'

onLaunch(() => {
  const platform = usePlatformStore()
  platform.hydrate()
  setupPrivacyListeners()
})
</script>

<style>
/* 对齐 AI英语无痛学习库：天蓝→薄荷底 + 圆角软卡片 */
page {
  --c-sky: #96d7fa;
  --c-sky-soft: #e3f4fb;
  --c-grass: #8be07a;
  --c-primary: #2879a6;
  --c-primary-deep: #1f6fad;
  --c-primary-soft: #e4f3fc;
  --c-duo-green: #49b600;
  --c-duo-green-deep: #389800;
  --c-bg: #e8edf0;
  --c-card: #ffffff;
  --c-ink: #26394a;
  --c-navy: #26394a;
  --c-muted: #74879a;
  --c-border: rgba(38, 57, 74, 0.08);
  --c-green: #49b600;
  --c-green-soft: #eff8e7;
  --c-orange: #ff9b43;
  --c-orange-soft: #fff1db;
  --c-coral: #ff686c;
  --c-coral-soft: #fbd4d5;
  --c-lemon: #fff0ad;
  --c-lemon-soft: #fff5d8;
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
  --shadow-soft: 0 10rpx 30rpx rgba(99, 141, 165, 0.1);
  --shadow-pop: 0 10rpx 0 rgba(56, 152, 0, 0.2);

  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
  color: var(--c-ink);
  background: var(--c-bg);
  font-size: 28rpx;
  line-height: 1.4;
  -webkit-font-smoothing: antialiased;
}

button::after {
  border: none;
}

.page {
  min-height: 100vh;
  padding: 29rpx 29rpx 44rpx;
  box-sizing: border-box;
  background:
    radial-gradient(ellipse at 98% 13%, #f8fdff 0%, transparent 29%),
    radial-gradient(ellipse at 2% 11%, #d1e6c8 0%, transparent 25%),
    linear-gradient(180deg, #a0dcfa 0%, #e3f4fb 53%, #edf8ef 100%);
}

.card {
  background: var(--c-card);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-soft);
  padding: 28rpx;
  margin-bottom: 22rpx;
}

.btn-primary {
  background: linear-gradient(180deg, #82d44a 0%, #49b600 100%);
  color: #fff;
  border-radius: 999rpx;
  font-size: 32rpx;
  font-weight: 750;
  box-shadow: inset 0 -6rpx 0 #389800;
  letter-spacing: 1rpx;
}
.btn-primary:active {
  transform: scale(0.985);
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
  font-weight: 750;
  box-shadow: var(--shadow-soft);
  border: 2rpx solid rgba(38, 57, 74, 0.08);
}
.btn-ghost:active {
  transform: scale(0.985);
}

.chip {
  display: inline-block;
  padding: 8rpx 18rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
  font-weight: 750;
  background: var(--c-lemon-soft);
  color: #8a5a00;
}
.chip.green {
  background: var(--c-green-soft);
  color: #2e7d32;
}
.chip.gray {
  background: #eef2f7;
  color: var(--c-muted);
}

.h1 {
  display: block;
  font-size: 48rpx;
  font-weight: 750;
  letter-spacing: 0.4rpx;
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
  font-size: 36rpx;
  font-weight: 750;
  color: var(--c-ink);
}
</style>
