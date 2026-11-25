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
  store.attempts.filter((a) => a.action === 'complete' || a.action === 'answer').slice(0, 8),
)
</script>

<template>
  <AppShell
    mode="child"
    active="report"
    title="学习跟踪 · 学习报告"
    :subtitle="`${store.child.nick} · ${store.weeklyReport.weekLabel}`"
    :chip="store.goal.currentLevel"
  >
    <section class="card" style="margin-bottom: 14px">
      <div class="card-title">这一周的学习足迹</div>
      <div class="day-row">
        <span
          v-for="(d, i) in days"
          :key="d"
          class="day"
          :class="{ done: i < store.completedCount, today: i === store.completedCount }"
        >
          {{ i < store.completedCount ? '✓' : d }}
        </span>
      </div>
      <div class="metrics">
        <div><span>已完成活动</span><b>{{ store.completedCount }}</b></div>
        <div><span>已验证能力</span><b>{{ store.verifiedCount }}</b></div>
      </div>
    </section>

    <section class="card" style="margin-bottom: 14px">
      <div class="card-title">听说读写进展</div>
      <div v-for="ind in store.progressDims" :key="ind.competencyId" class="skill">
        <strong>{{ ind.label }}</strong>
        <div class="track">
          <div class="fill blue" :style="{ width: `${pct(ind.verified, ind.total)}%` }" />
        </div>
        <em>{{ pct(ind.verified, ind.total) }}%</em>
      </div>
      <p class="tiny-note" style="margin-bottom: 0">完成任务 ≠ 掌握；升级需要证据 + 家长确认。</p>
    </section>

    <section class="card" style="margin-bottom: 14px">
      <div class="card-title">本周可验证的进步</div>
      <div v-if="!footprint.length" class="tiny-note">还没有记录，去做几个小任务吧。</div>
      <div v-for="a in footprint" :key="a.attemptId" class="foot">
        <span>{{ a.verifiedStatus === 'verified' ? '✅' : '⌛' }}</span>
        <div>
          <b>{{ a.competencyId }} · {{ a.action }}</b>
          <small>{{ a.verifiedStatus }} · {{ a.evaluationSource }}</small>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="card-title">下周建议</div>
      <ul class="tips">
        <li v-for="n in store.weeklyReport.nextActions" :key="n">{{ n }}</li>
      </ul>
    </section>
  </AppShell>
</template>

<style scoped>
.day-row {
  display: flex;
  gap: 8px;
  margin: 14px 0 16px;
  flex-wrap: wrap;
}
.day {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: #eef4ff;
  color: #5a7198;
  font-size: 13px;
  font-weight: 750;
}
.day.done {
  background: #3478f6;
  color: #fff;
}
.day.today {
  outline: 2px solid #94b8ff;
}
.metrics {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.metrics div {
  background: #f5f8ff;
  border-radius: 14px;
  padding: 12px 14px;
}
.metrics span {
  display: block;
  font-size: 12px;
  color: #7a8aa8;
}
.metrics b {
  display: block;
  margin-top: 4px;
  font-size: 22px;
  color: #1f2a44;
}
.skill {
  display: grid;
  grid-template-columns: 64px 1fr 42px;
  gap: 10px;
  align-items: center;
  margin-top: 12px;
}
.skill strong {
  font-size: 13px;
}
.skill em {
  font-style: normal;
  font-size: 12px;
  color: #5a7198;
  text-align: right;
}
.track {
  height: 8px;
  border-radius: 99px;
  background: #e8eef8;
  overflow: hidden;
}
.fill {
  height: 100%;
  border-radius: 99px;
}
.fill.blue {
  background: #3478f6;
}
.foot {
  display: flex;
  gap: 10px;
  margin-top: 12px;
  align-items: flex-start;
}
.foot b {
  display: block;
  font-size: 13px;
}
.foot small {
  display: block;
  margin-top: 2px;
  color: #7a8aa8;
  font-size: 12px;
}
.tips {
  margin: 12px 0 0;
  padding-left: 18px;
  color: #2a3344;
  font-size: 14px;
  line-height: 1.55;
}
</style>
