<script setup lang="ts">
import { useRouter } from 'vue-router'
import AppShell from '@/components/AppShell.vue'
import { PRODUCT_ORDER, PRODUCTS } from '@/product/layers'
import { useLearningStore } from '@/stores/learning'

const store = useLearningStore()
const router = useRouter()

const accents: Record<string, { bg: string; ring: string; bump: string }> = {
  textbook: { bg: 'linear-gradient(160deg,#e8f3ff,#d6e9ff)', ring: '#7eb6ff', bump: '#4d8ff8' },
  assessment: { bg: 'linear-gradient(160deg,#e9fff4,#cff8e2)', ring: '#6fdfad', bump: '#3ecf8e' },
  reader: { bg: 'linear-gradient(160deg,#fff4e5,#ffe2b8)', ring: '#ffc56d', bump: '#ffb020' },
  songs: { bg: 'linear-gradient(160deg,#ffe9e2,#ffd0c4)', ring: '#ff9b7d', bump: '#ff7a59' },
}

function openProduct(path: string) {
  router.push(path)
}
</script>

<template>
  <AppShell
    mode="child"
    active="market"
    title="英语超市"
    subtitle="点一张大卡片开始玩！任务和报告在「学习跟踪」，等级在「成长档案」。"
    :chip="`当前 ${store.goal.currentLevel}`"
    :show-columns="false"
  >
    <section class="hero cartoon-pop">
      <div class="hero-copy">
        <p class="hi">Hi，{{ store.child.nick }}！</p>
        <h2>今天想玩哪一关？</h2>
        <p class="tip">四个产品都在这里，点进去就能学～</p>
      </div>
      <img class="mascot cartoon-float" src="/assets/mascot.svg" alt="" />
    </section>

    <section class="market">
      <button
        v-for="(id, i) in PRODUCT_ORDER"
        :key="id"
        type="button"
        class="product-card cartoon-pop"
        :style="{
          background: accents[id].bg,
          borderColor: accents[id].ring,
          animationDelay: `${i * 0.06}s`,
          ['--bump' as string]: accents[id].bump,
        }"
        @click="openProduct(PRODUCTS[id].homePath)"
      >
        <span class="badge">0{{ i + 1 }}</span>
        <span class="ico">{{ PRODUCTS[id].icon }}</span>
        <strong>{{ PRODUCTS[id].name }}</strong>
        <p>{{ PRODUCTS[id].blurb }}</p>
        <span class="go">冲鸭 →</span>
      </button>
    </section>
  </AppShell>
</template>

<style scoped>
.hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
  padding: 18px 22px;
  border-radius: 28px;
  border: 3px solid #ffe566;
  background: linear-gradient(120deg, #fff9d6, #fff);
  box-shadow: 0 10px 0 rgba(224, 154, 18, 0.18);
}
.hero-copy .hi {
  margin: 0;
  font-family: var(--font-display, Fredoka, sans-serif);
  font-size: 15px;
  font-weight: 700;
  color: #9a6a00;
}
.hero-copy h2 {
  margin: 4px 0 6px;
  font-family: var(--font-display, Fredoka, sans-serif);
  font-size: clamp(24px, 3vw, 32px);
  color: #17325c;
}
.tip {
  margin: 0;
  color: #6b7f9e;
  font-size: 14px;
}
.mascot {
  width: 120px;
  height: 110px;
  object-fit: contain;
  flex-shrink: 0;
}
.market {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}
.product-card {
  position: relative;
  text-align: left;
  border: 3px solid;
  border-radius: 28px;
  padding: 22px 20px 18px;
  cursor: pointer;
  display: grid;
  gap: 8px;
  box-shadow: 0 12px 0 var(--bump, #4d8ff8);
  font: inherit;
  color: inherit;
  transition: transform 0.12s ease, box-shadow 0.12s ease;
}
.product-card:hover {
  transform: translateY(-4px);
}
.product-card:active {
  transform: translateY(6px);
  box-shadow: 0 4px 0 var(--bump, #4d8ff8);
}
.badge {
  position: absolute;
  top: 14px;
  right: 14px;
  min-width: 36px;
  height: 28px;
  padding: 0 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.85);
  color: #5f7396;
  font-family: var(--font-display, Fredoka, sans-serif);
  font-size: 13px;
  font-weight: 700;
  display: grid;
  place-items: center;
}
.ico {
  font-size: 42px;
  line-height: 1;
  filter: drop-shadow(0 4px 0 rgba(0, 0, 0, 0.06));
}
.product-card strong {
  font-size: 22px;
  color: #17325c;
}
.product-card p {
  margin: 0;
  font-size: 14px;
  color: #5f7396;
  line-height: 1.45;
  min-height: 2.8em;
}
.go {
  margin-top: 4px;
  width: fit-content;
  padding: 8px 14px;
  border-radius: 999px;
  background: #fff;
  font-size: 14px;
  font-weight: 800;
  color: #1f63d8;
  box-shadow: 0 3px 0 rgba(31, 99, 216, 0.2);
}
@media (max-width: 820px) {
  .hero {
    padding: 14px 14px;
    border-radius: 22px;
    box-shadow: 0 6px 0 rgba(224, 154, 18, 0.16);
  }
  .hero-copy h2 {
    font-size: 22px;
  }
  .tip {
    font-size: 13px;
  }
  .mascot {
    width: 72px;
    height: 68px;
  }
  .market {
    grid-template-columns: 1fr;
    gap: 14px;
  }
  .product-card {
    border-radius: 22px;
    padding: 18px 16px 16px;
    box-shadow: 0 8px 0 var(--bump, #4d8ff8);
  }
  .product-card strong {
    font-size: 20px;
  }
  .ico {
    font-size: 36px;
  }
}
</style>
