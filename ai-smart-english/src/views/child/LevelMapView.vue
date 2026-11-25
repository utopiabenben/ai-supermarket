<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AppShell from '@/components/AppShell.vue'
import type { LevelId } from '@/types/learning'
import { useLearningStore } from '@/stores/learning'

const store = useLearningStore()
const router = useRouter()
const tip = ref('')

function pct(v: number, t: number) {
  return Math.round((v / Math.max(t, 1)) * 100)
}

function enterLevel(levelId: LevelId) {
  const res = store.switchToLevel(levelId, { unlock: true })
  tip.value = res.message
  if (res.ok) router.push('/child')
}

function unlockAll() {
  store.unlockAllLevelsForDemo()
  tip.value = '演示：已解锁 L1–L8，可逐级进入学习周。'
}
</script>

<template>
  <AppShell
    mode="child"
    active="archive"
    title="成长档案"
    :subtitle="`${store.child.nick} · ${store.child.age}岁 · ${store.child.gradeLabel} · 等级地图与课本掌握`"
    :chip="`当前 ${store.goal.currentLevel} → 目标 ${store.goal.targetLevel}`"
  >
    <section class="card" style="margin-bottom: 17px">
      <div class="row space" style="margin-bottom: 14px">
        <div class="card-title">🗺️ 8级英语成长路线</div>
        <button class="button secondary" type="button" @click="unlockAll">演示解锁全部</button>
      </div>
      <div class="level-grid">
        <button
          v-for="lv in store.levels"
          :key="lv.levelId"
          type="button"
          class="level-card"
          :class="{
            current: lv.levelId === store.goal.currentLevel,
            passed: lv.unlocked && lv.levelId !== store.goal.currentLevel,
          }"
          @click="enterLevel(lv.levelId)"
        >
          <strong>{{ lv.unlocked ? (lv.levelId === store.goal.currentLevel ? '📍' : '✅') : '🔒' }} {{ lv.levelId }}</strong>
          <b>{{ lv.name }}</b>
          <small class="grade">{{ lv.gradeHint }}</small>
          <small class="book">{{ lv.textbookLabel || lv.weekTheme }}</small>
          <small>{{ lv.ageHint }}</small>
          <small style="color: #3478f6; font-weight: 750">点击进入 →</small>
        </button>
      </div>
      <p v-if="tip" class="feedback-box" style="margin-top: 12px; font-size: 13px">{{ tip }}</p>
      <p class="tiny-note" style="margin-bottom: 0">
        L1～L8 对齐沪教牛津公开 Module/Unit 主题与课标 can-do；不嵌入受版权课本正文。正式升级仍需证据 + 家长确认。
      </p>
    </section>

    <section class="card" style="margin-bottom: 17px">
      <div class="card-title">📘 {{ store.goal.currentLevel }} 对应课本主题</div>
      <div class="p-notice" style="margin-top: 12px">
        {{ store.currentLevelMeta?.textbookLabel || store.curriculumTrack?.textbook }}
        <br />
        本周：{{ store.currentLevelMeta?.weekTheme }} · {{ store.curriculumTrack?.focus }}
      </div>
      <ul class="unit-list">
        <li v-for="u in store.curriculumTrack?.units || []" :key="u.id">
          <strong>{{ u.moduleZh }} · {{ u.unitZh }}</strong>
          <span>{{ u.canDo.join('；') }}</span>
        </li>
      </ul>
    </section>

    <section class="card">
      <div class="card-title">📈 {{ store.goal.currentLevel }} 掌握清单</div>
      <div class="learning-pair" style="margin-top: 14px">
        <div>
          <div v-for="ind in store.progressDims" :key="ind.competencyId" class="progress-info">
            <strong>{{ ind.label }}</strong>
            <div class="track">
              <div
                class="fill"
                :class="ind.competencyId === 'speaking' ? 'purple' : 'blue'"
                :style="{ width: `${pct(ind.verified, ind.total)}%` }"
              />
            </div>
            <span class="badge-num">{{ ind.verified }}/{{ ind.total }}</span>
          </div>
        </div>
        <div>
          <div class="mastery-box">
            <p v-for="(m, i) in store.masteryItems.slice(0, 6)" :key="`${m.unitId}-${i}`">
              ☐ {{ m.canDo }}
              <small>{{ m.unitLabel }}</small>
            </p>
            <p v-if="!store.masteryItems.length" class="tiny-note">本级掌握项加载中…</p>
          </div>
        </div>
      </div>
    </section>
  </AppShell>
</template>

<style scoped>
.level-card {
  cursor: pointer;
  font: inherit;
  color: inherit;
}
.level-card .grade {
  display: block;
  margin-top: 2px;
  color: #3478f6;
  font-weight: 750;
}
.level-card .book {
  display: block;
  color: #5a6475;
  font-size: 11px;
  line-height: 1.35;
}
.unit-list {
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 10px;
}
.unit-list li {
  display: grid;
  gap: 4px;
  padding: 10px 12px;
  background: #f5f8ff;
  border-radius: 12px;
}
.unit-list strong {
  font-size: 13px;
}
.unit-list span {
  font-size: 12px;
  color: #5a6475;
  line-height: 1.4;
}
.mastery-box p {
  margin: 0 0 8px;
  font-size: 13px;
  line-height: 1.4;
}
.mastery-box small {
  display: block;
  color: #8a93a3;
  font-size: 11px;
  margin-top: 2px;
}
</style>
