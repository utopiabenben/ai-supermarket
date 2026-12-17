<template>
  <view class="page home">
    <view class="content">
      <view class="greeting">
        <view class="greet-left">
          <text class="hello">嗨，欢迎回来</text>
          <text class="title">英语小岛</text>
        </view>
        <view class="switch" role="group">
          <view
            class="switch-btn"
            :class="{ on: stage === 'preschool' }"
            @tap="setStage('preschool')"
          >低幼</view>
          <view
            class="switch-btn"
            :class="{ on: stage === 'primary' }"
            @tap="setStage('primary')"
          >小学</view>
        </view>
      </view>

      <view class="resume" @tap="openPrimary">
        <image class="owl" src="/static/library/owl.png" mode="aspectFill" />
        <view class="resume-text">
          <view class="bubble">继续刚才的学习吧～</view>
          <text class="topic">{{ stageCfg.topic }}</text>
          <text class="sub">{{ lastLearnText }}</text>
          <button class="green" type="button" @tap.stop="openPrimary">继续学习</button>
        </view>
      </view>

      <view class="feature" @tap="go('/pages/learn/word-game')">
        <view class="feature-left">
          <text class="eyebrow">词汇学习</text>
          <text class="feature-h2">{{ stageCfg.vocabTitle }}</text>
          <text class="feature-p">认一认 · 听一听 · 读一读</text>
        </view>
        <view class="start">开始</view>
      </view>

      <view class="section-head">
        <text class="section-h2">英语学习库</text>
        <text class="section-span">点一张卡片开玩</text>
      </view>

      <view class="tiles">
        <view class="tile" @tap="go('/pages/learn/word-game')">
          <image class="tile-image" src="/static/library/cards.png" mode="aspectFill" />
          <view class="tile-copy">
            <text class="tile-strong">英语卡片</text>
            <text class="tile-small">{{ stageCfg.cardsSub }}</text>
          </view>
        </view>
        <view class="tile music" @tap="go('/pages/songs/list')">
          <image class="tile-image" src="/static/library/music.png" mode="aspectFill" />
          <view class="tile-copy">
            <text class="tile-strong">歌曲乐园</text>
            <text class="tile-small">{{ stageCfg.musicSub }}</text>
          </view>
        </view>
      </view>

      <view
        v-if="stage === 'primary'"
        class="textbook"
        @tap="go('/pages/learn/textbook')"
      >
        <image class="tb-img" src="/static/library/textbook.png" mode="aspectFill" />
        <view class="tb-mid">
          <text class="tb-strong">课本枢纽</text>
          <text class="tb-sub">单词 · 词组 · 跟读 · 跟唱 · 打印</text>
        </view>
        <text class="arrow">›</text>
      </view>

      <view class="section-head">
        <text class="section-h2">英语测评</text>
      </view>
      <view class="assessments">
        <view class="assessment" @tap="go('/pages/learn/assessment')">
          <image class="a-img" src="/static/library/assess-ability.png" mode="aspectFill" />
          <view class="a-mid">
            <text class="a-strong">能力测评</text>
            <text class="a-sub">学生英语水平</text>
          </view>
        </view>
        <view class="assessment a2" @tap="go('/pages/parent/parent')">
          <image class="a-img" src="/static/library/assess-parent.png" mode="aspectFill" />
          <view class="a-mid">
            <text class="a-strong">认知测评</text>
            <text class="a-sub">家长英语认知</text>
          </view>
        </view>
      </view>

      <text class="notice" @longpress="onLogout">AI英语无痛学习库</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { activityRoute } from '@/data/curriculum'
import { ensureAccess } from '@/utils/guard'
import { useLearningStore } from '@/stores/learning'
import { usePlatformStore } from '@/stores/platform'

type Stage = 'preschool' | 'primary'
const STAGE_KEY = 'english-library-stage'

const platform = usePlatformStore()
const learning = useLearningStore()
const stage = ref<Stage>('primary')

const stageConfig = {
  preschool: {
    topic: '动物与我的朋友',
    lastFallback: '上次学习：动物卡片',
    vocabTitle: '低幼启蒙词汇',
    cardsSub: '看图片 · 听发音',
    musicSub: '英语启蒙儿歌',
  },
  primary: {
    topic: '动物与我的朋友',
    lastFallback: '上次学习：动物词汇',
    vocabTitle: '小学考纲词汇',
    cardsSub: '看图认词 · 单词发音',
    musicSub: '30首儿歌跟唱',
  },
} as const

const stageCfg = computed(() => stageConfig[stage.value])
const lastLearnText = computed(() => {
  const a = learning.todayActivity
  if (a?.title) return `上次学习：${a.title}`
  return stageCfg.value.lastFallback
})

onShow(async () => {
  const saved = uni.getStorageSync(STAGE_KEY)
  if (saved === 'preschool' || saved === 'primary') stage.value = saved
  const ok = await ensureAccess('/pages/home/home')
  if (!ok) return
  await platform.refreshEntitlements()
})

function setStage(s: Stage) {
  stage.value = s
  try {
    uni.setStorageSync(STAGE_KEY, s)
  } catch {
    /* ignore */
  }
}

function openToday() {
  const a = learning.todayActivity
  if (!a) return
  if (a.status === 'not_started') learning.setActivityStatus(a.activityId, 'in_progress')
  uni.navigateTo({ url: activityRoute(a) })
}

function openPrimary() {
  const a = learning.todayActivity
  if (!a || a.status === 'mastered') {
    go(stage.value === 'preschool' ? '/pages/songs/list' : '/pages/learn/textbook')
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
/* 1:1 对齐 AI_English_Learning_Library.html（414 设计宽 → rpx≈px×1.81，取整） */
.home {
  color: #26394a;
  padding: 0 !important;
  background:
    radial-gradient(ellipse at 98% 13%, #f8fdff 0%, transparent 29%),
    radial-gradient(ellipse at 2% 11%, #d1e6c8 0%, transparent 25%),
    linear-gradient(180deg, #a0dcfa 0%, #e3f4fb 53%, #edf8ef 100%) !important;
}
.content {
  padding: 29rpx 29rpx 44rpx;
  box-sizing: border-box;
}

.greeting {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0 0 24rpx;
  gap: 14rpx;
}
.hello {
  color: #347da6;
  font-weight: 600;
  font-size: 24rpx;
  margin-bottom: 5rpx;
  display: block;
}
.title {
  font-size: 45rpx;
  line-height: 1.2;
  margin: 0;
  font-weight: 750;
  letter-spacing: 0.7rpx;
  display: block;
  color: #26394a;
}
.switch {
  display: flex;
  align-items: center;
  gap: 4rpx;
  background: rgba(255, 255, 255, 0.68);
  border: 2rpx solid #fff;
  padding: 5rpx;
  border-radius: 40rpx;
  white-space: nowrap;
  flex-shrink: 0;
}
.switch-btn {
  background: transparent;
  border-radius: 31rpx;
  padding: 11rpx 18rpx;
  font-size: 22rpx;
  color: #587185;
  font-weight: 600;
}
.switch-btn.on {
  background: #fff;
  color: #2879a6;
  box-shadow: 0 4rpx 13rpx rgba(80, 127, 152, 0.114);
}

.resume {
  display: grid;
  grid-template-columns: 32% 1fr;
  gap: 18rpx;
  padding: 18rpx;
  background: #fff;
  border: 2rpx solid #fff;
  border-radius: 43rpx;
  box-shadow: 0 9rpx 27rpx rgba(99, 141, 165, 0.086);
  align-items: stretch;
}
.owl {
  width: 100%;
  height: 100%;
  min-height: 239rpx;
  border-radius: 27rpx;
  display: block;
  background: #e8f4ff;
}
.resume-text {
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 11rpx;
}
.bubble {
  background: #e4f3fc;
  color: #347da6;
  font-size: 24rpx;
  font-weight: 650;
  padding: 16rpx 18rpx;
  border-radius: 22rpx;
}
.topic {
  font-weight: 700;
  font-size: 29rpx;
  line-height: 1.35;
  color: #26394a;
}
.sub {
  font-size: 22rpx;
  color: #74879a;
  line-height: 1.4;
  margin-top: 0;
  font-weight: 400;
}
.green {
  width: 100%;
  min-height: 69rpx;
  line-height: 69rpx;
  border-radius: 34rpx;
  color: #fff;
  background: linear-gradient(#82d44a, #49b600);
  box-shadow: inset 0 -5rpx 0 #389800;
  font-size: 27rpx;
  font-weight: 750;
  letter-spacing: 2rpx;
  margin-top: 4rpx;
  padding: 0;
}
.green::after {
  border: none;
}
.green:active {
  transform: scale(0.985);
}

.feature {
  margin-top: 22rpx;
  background: linear-gradient(112deg, #ff9b43, #ff686c);
  color: #fff;
  border-radius: 38rpx;
  min-height: 170rpx;
  padding: 25rpx 27rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18rpx;
  box-shadow: 0 13rpx 31rpx rgba(244, 139, 109, 0.157);
}
.feature:active {
  transform: scale(0.985);
}
.eyebrow {
  font-size: 22rpx;
  font-weight: 650;
  opacity: 0.95;
  margin-bottom: 9rpx;
  display: block;
}
.feature-h2 {
  font-size: 34rpx;
  line-height: 1.25;
  margin: 0 0 7rpx;
  font-weight: 750;
  display: block;
}
.feature-p {
  font-size: 22rpx;
  margin: 0;
  opacity: 0.96;
  display: block;
}
.start {
  border-radius: 45rpx;
  background: #fff;
  color: #e57847;
  padding: 18rpx 27rpx;
  font-size: 25rpx;
  font-weight: 750;
  box-shadow: 0 5rpx 13rpx rgba(213, 99, 80, 0.149);
  flex-shrink: 0;
}

.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 14rpx;
  margin: 31rpx 0 16rpx;
}
.section-h2 {
  font-size: 33rpx;
  margin: 0;
  font-weight: 750;
  color: #26394a;
}
.section-span {
  font-size: 22rpx;
  color: #758a9c;
}

.tiles {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
}
.tile {
  text-align: left;
  border-radius: 27rpx;
  overflow: hidden;
  padding: 0;
  box-shadow: 0 9rpx 18rpx rgba(112, 138, 155, 0.082);
  background: #f9e0b5;
  display: block;
  width: 100%;
}
.tile.music {
  background: #fbd4d5;
}
.tile:active {
  transform: scale(0.985);
}
.tile-image {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 1.65;
  background: #fff;
}
.tile-copy {
  padding: 16rpx 18rpx 18rpx;
  display: block;
}
.tile-strong {
  display: block;
  font-size: 27rpx;
  line-height: 1.3;
  margin-bottom: 5rpx;
  font-weight: 750;
  color: #26394a;
}
.tile-small {
  display: block;
  font-size: 22rpx;
  color: #78899a;
  font-weight: 600;
}

.textbook {
  margin-top: 16rpx;
  border-radius: 27rpx;
  background: linear-gradient(110deg, #fff5d8, #fff0ad);
  display: flex;
  align-items: center;
  gap: 20rpx;
  width: 100%;
  text-align: left;
  padding: 18rpx;
  box-sizing: border-box;
}
.textbook:active {
  transform: scale(0.985);
}
.tb-img {
  width: 96rpx;
  height: 96rpx;
  object-fit: cover;
  border-radius: 18rpx;
  flex-shrink: 0;
  background: #fff;
}
.tb-mid {
  flex: 1;
  min-width: 0;
}
.tb-strong {
  display: block;
  font-size: 27rpx;
  margin-bottom: 5rpx;
  font-weight: 750;
  color: #26394a;
}
.tb-sub {
  display: block;
  font-size: 22rpx;
  color: #74879a;
  line-height: 1.4;
}
.arrow {
  margin-left: auto;
  color: #8b927e;
  font-size: 40rpx;
  line-height: 1;
}

.assessments {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
}
.assessment {
  background: rgba(248, 252, 255, 0.85);
  display: flex;
  align-items: center;
  gap: 13rpx;
  min-height: 105rpx;
  padding: 16rpx;
  border-radius: 27rpx;
  text-align: left;
  box-sizing: border-box;
}
.assessment.a2 {
  background: #eff8e7;
}
.assessment:active {
  transform: scale(0.985);
}
.a-img {
  width: 63rpx;
  height: 63rpx;
  border-radius: 14rpx;
  flex-shrink: 0;
  background: #fff;
}
.a-mid {
  min-width: 0;
}
.a-strong {
  display: block;
  font-size: 24rpx;
  white-space: nowrap;
  font-weight: 750;
  color: #26394a;
  margin-bottom: 5rpx;
}
.a-sub {
  display: block;
  font-size: 20rpx;
  color: #74879a;
  line-height: 1.4;
}

.notice {
  font-size: 20rpx;
  color: #7f969e;
  text-align: center;
  margin: 27rpx 0 0;
  display: block;
}
</style>
