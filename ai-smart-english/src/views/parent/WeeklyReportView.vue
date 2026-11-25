<script setup lang="ts">
import { computed } from 'vue'
import AppShell from '@/components/AppShell.vue'
import { useLearningStore } from '@/stores/learning'

const store = useLearningStore()

function pct(v: number, t: number) {
  return Math.round((v / Math.max(t, 1)) * 100)
}

const days = ['一', '二', '三', '四', '五', '六', '日']
const footprint = computed(() =>
  store.attempts.filter((a) => a.action === 'complete' || a.action === 'answer').slice(0, 6),
)
</script>

<template>
  <AppShell mode="parent" active="report">
    <div class="row space" style="margin-bottom: 14px">
      <div>
        <b style="font-size: 18px">本周英语成长报告</b>
        <div class="p-sub">{{ store.child.nick }} · {{ store.weeklyReport.weekLabel }}</div>
      </div>
      <span class="tag">{{ store.goal.currentLevel }}</span>
    </div>

    <section class="p-card">
      <div class="p-title">这一周的学习足迹</div>
      <div class="p-day" style="margin-top: 13px">
        <span v-for="(d, i) in days" :key="d" :class="{ done: i < store.completedCount, today: i === store.completedCount }">
          {{ i < store.completedCount ? '✓' : d }}
        </span>
      </div>
      <div class="p-two" style="margin-top: 17px">
        <div class="p-metric"><span>已完成活动</span><b>{{ store.completedCount }}</b></div>
        <div class="p-metric"><span>已验证能力</span><b>{{ store.verifiedCount }}</b></div>
      </div>
    </section>

    <section class="p-card">
      <div class="row space">
        <div class="p-title">听说读写进展</div>
        <span class="tag purple">观察中</span>
      </div>
      <div v-for="ind in store.progressDims" :key="ind.competencyId" class="p-skill">
        <span>{{ ind.label }}</span>
        <div class="p-track"><div class="fill blue" :style="{ width: `${pct(ind.verified, ind.total)}%` }" /></div>
        <em>{{ pct(ind.verified, ind.total) }}%</em>
      </div>
      <p class="p-sub">L1 阶段写作暂不作硬性测评；打卡进度与掌握状态分开。</p>
    </section>

    <section class="p-card">
      <div class="p-title">本周可验证的进步</div>
      <div v-for="a in footprint" :key="a.attemptId" style="display: flex; gap: 9px; margin-top: 12px">
        <span style="font-size: 22px">{{ a.verifiedStatus === 'verified' ? '✅' : '⌛' }}</span>
        <div>
          <b style="font-size: 13px">{{ a.competencyId }} · {{ a.action }}</b>
          <div class="p-sub">{{ a.verifiedStatus }} · {{ a.evaluationSource }}</div>
        </div>
      </div>
      <div v-if="!footprint.length" class="p-sub" style="margin-top: 10px">暂无记录</div>
    </section>

    <section class="p-card">
      <div class="p-title">下周建议</div>
      <div class="p-notice" style="margin-top: 11px">
        {{ store.weeklyReport.nextActions.join('；') }}
      </div>
    </section>

    <div class="footer-note">执行足迹与能力证据分开；不显示虚构录取率。</div>
  </AppShell>
</template>
