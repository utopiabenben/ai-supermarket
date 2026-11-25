<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Message } from '@arco-design/web-vue'
import AppShell from '@/components/AppShell.vue'
import type { LevelId } from '@/types/learning'
import { useLearningStore } from '@/stores/learning'
import { usePlatformStore } from '@/stores/platform'

const store = useLearningStore()
const platform = usePlatformStore()
const router = useRouter()
const upgradeMsg = ref('')
const platformMsg = ref('')

onMounted(() => {
  platform.hydrate()
  if (platform.isLoggedIn) void platform.refreshEntitlements()
})

async function platformPurchase() {
  try {
    const r = await platform.simulatePurchase(99)
    platformMsg.value = `订单事件已回传中台：${JSON.stringify(r?.result?.orderRef?.externalOrderId || r)}`
    Message.success('已向中台上报 order.paid')
  } catch (e) {
    Message.error(e instanceof Error ? e.message : '上报失败')
  }
}

async function platformUsage() {
  try {
    await platform.trackAiUsage(10)
    Message.success('已上报 AI 用量 ai.tokens +10')
  } catch (e) {
    Message.error(e instanceof Error ? e.message : '用量上报失败')
  }
}

const doneToday = computed(
  () => store.activities.filter((a) => a.status === 'completed_unverified' || a.status === 'mastered').length,
)

function pct(verified: number, total: number) {
  return Math.round((verified / Math.max(total, 1)) * 100)
}

function approve(activityId: string) {
  store.parentVerifyActivity(activityId, true, '家长确认：孩子能独立完成')
}

function reject(activityId: string) {
  store.parentVerifyActivity(activityId, false, '家长观察：还需巩固')
}

function tryUpgrade() {
  upgradeMsg.value = store.confirmLevelUpgrade().message
}
</script>

<template>
  <AppShell mode="parent" active="parent">
    <div class="row space" style="margin-bottom: 13px">
      <div>
        <b style="font-size: 18px">{{ store.child.nick }}的英语成长</b>
        <div class="p-sub">{{ store.child.age }}岁 · 监护同意 {{ store.child.consentStatus }}</div>
      </div>
      <span class="avatar" style="font-size: 21px; width: 38px; height: 38px">👧</span>
    </div>

    <section class="p-card">
      <div class="row space">
        <span class="p-title">SaaS 中台账号</span>
        <span class="tag" :class="platform.isLoggedIn ? 'green' : ''">
          {{ platform.isLoggedIn ? '已登录' : '未登录' }}
        </span>
      </div>
      <p class="p-sub" style="margin-top: 8px">
        {{
          platform.isLoggedIn
            ? `账号 ${platform.displayName} · 权益 ${platform.entitlements.length} 项`
            : '登录后可同步订阅权益，并向中台回传订单/用量事件'
        }}
      </p>
      <div class="p-two" style="margin-top: 10px">
        <button
          v-if="!platform.isLoggedIn"
          class="button"
          type="button"
          style="width: 100%"
          @click="router.push('/parent/login')"
        >
          登录中台
        </button>
        <button
          v-else
          class="button secondary"
          type="button"
          style="width: 100%"
          @click="platform.logout()"
        >
          退出中台
        </button>
        <button
          class="button light"
          type="button"
          style="width: 100%"
          :disabled="!platform.isLoggedIn"
          @click="platformPurchase"
        >
          模拟购课回传
        </button>
      </div>
      <button
        class="button light"
        type="button"
        style="width: 100%; margin-top: 8px"
        :disabled="!platform.isLoggedIn"
        @click="platformUsage"
      >
        上报 AI 用量 +10
      </button>
      <p v-if="platformMsg" class="p-sub" style="margin-top: 8px">{{ platformMsg }}</p>
    </section>

    <div class="p-hero">
      <small>当前英语水平</small>
      <h2>{{ store.goal.currentLevel }} 起步启蒙</h2>
      <div class="target">🎯 目标：达到 {{ store.goal.targetLevel }}</div>
      <div class="p-track" style="background: #ffffff50; margin-top: 18px">
        <div class="fill" style="width: 52%; background: #bfefff" />
      </div>
      <small>已完成部分阶段指标 · 达标以独立验证为准</small>
    </div>

    <section class="p-card">
      <div class="row space">
        <span class="p-title">今日学习情况</span>
        <span class="tag green">完成 {{ doneToday }}/{{ store.activities.length }} 项</span>
      </div>
      <div class="p-two" style="margin-top: 13px">
        <div class="p-metric"><span>已验证能力</span><b>{{ store.verifiedCount }}</b></div>
        <div class="p-metric"><span>待复核</span><b>{{ store.pendingReview.length }}</b></div>
      </div>
    </section>

    <section class="p-card">
      <div class="p-title">当前能力与目标差距</div>
      <div v-for="ind in store.progressDims" :key="ind.competencyId" class="p-skill">
        <span>{{ ind.label }}</span>
        <div class="p-track">
          <div class="fill blue" :style="{ width: `${pct(ind.verified, ind.total)}%` }" />
        </div>
        <em>{{ pct(ind.verified, ind.total) }}%</em>
      </div>
      <p class="p-sub">上线后按证据计算；禁止把打卡当掌握。</p>
    </section>

    <section class="p-card">
      <div class="p-title">待复核证据</div>
      <div v-if="!store.pendingReview.length" class="p-sub" style="margin-top: 8px">暂无待复核任务</div>
      <div v-for="a in store.pendingReview" :key="a.activityId" style="margin-top: 10px">
        <b style="font-size: 13px">{{ a.title }}</b>
        <div class="p-sub">{{ a.status }} · {{ a.competencyId }}</div>
        <div class="p-two" style="margin-top: 8px">
          <button class="button success" type="button" style="width: 100%" @click="approve(a.activityId)">确认掌握</button>
          <button class="button secondary" type="button" style="width: 100%" @click="reject(a.activityId)">需巩固</button>
        </div>
      </div>
    </section>

    <section class="p-card">
      <div class="p-title">路线与目标</div>
      <div class="p-two" style="margin-top: 10px">
        <button
          class="button"
          :class="store.goal.routeMode === 'domestic' ? '' : 'secondary'"
          type="button"
          @click="store.setRouteMode('domestic')"
        >
          国内
        </button>
        <button
          class="button"
          :class="store.goal.routeMode === 'international' ? '' : 'secondary'"
          type="button"
          @click="store.setRouteMode('international')"
        >
          国际可选
        </button>
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px">
        <button
          v-for="lv in store.levels"
          :key="lv.levelId"
          type="button"
          class="button light level-pick"
          @click="store.setTargetLevel(lv.levelId as LevelId)"
        >
          <strong>{{ lv.levelId }}{{ store.goal.targetLevel === lv.levelId ? ' ✓' : '' }}</strong>
          <small>{{ lv.gradeHint }}</small>
          <small class="tb">{{ lv.textbookLabel }}</small>
        </button>
      </div>
      <button
        class="button"
        type="button"
        style="width: 100%; margin-top: 12px"
        :disabled="!store.canProposeUpgrade"
        @click="tryUpgrade"
      >
        {{ store.canProposeUpgrade ? '确认升级到下一级' : '证据不足，暂不可升级' }}
      </button>
      <p v-if="upgradeMsg" class="p-sub">{{ upgradeMsg }}</p>
    </section>

    <section class="p-card">
      <div class="p-title">歌曲工厂</div>
      <div class="p-notice" style="margin-top: 10px">
        上传歌曲 / 图片、填写中英歌词，自动生成跟唱学习页；孩子端「歌曲跟唱」可直接打开。
      </div>
      <button class="button" type="button" style="width: 100%; margin-top: 10px" @click="router.push('/parent/song-factory')">
        打开歌曲工厂 →
      </button>
    </section>

    <section class="p-card">
      <div class="p-title">明天可以怎么做？</div>
      <div class="p-notice" style="margin-top: 10px">
        当前 {{ store.goal.currentLevel }} · {{ store.currentLevelMeta?.textbookLabel || store.currentLevelMeta?.weekTheme }}。可在孩子端顶栏「成长档案」查看等级与掌握清单。
      </div>
      <button class="button secondary" type="button" style="width: 100%; margin-top: 10px" @click="router.push('/parent/weekly')">
        查看周报 →
      </button>
      <button class="button light" type="button" style="width: 100%; margin-top: 8px" @click="store.unlockAllLevelsForDemo()">
        演示解锁 L1–L8
      </button>
      <button class="button light" type="button" style="width: 100%; margin-top: 8px" @click="store.resetDemo()">
        重置演示数据
      </button>
    </section>

    <div class="footer-note">家长管理目标 · 儿童只看适龄的每日任务</div>
  </AppShell>
</template>

<style scoped>
.level-pick {
  display: inline-flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  padding: 8px 12px;
  min-width: 88px;
}
.level-pick strong {
  font-size: 14px;
}
.level-pick small {
  font-size: 11px;
  font-weight: 650;
  color: #647796;
  line-height: 1.2;
}
.level-pick small.tb {
  font-weight: 500;
  color: #8a93a3;
  max-width: 120px;
}
</style>
