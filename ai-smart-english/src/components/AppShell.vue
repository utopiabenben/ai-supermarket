<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  PRODUCTS,
  TOP_TABS,
  TRACK_FEATURES,
  productFromPath,
  topTabFromPath,
  type TopTabId,
} from '@/product/layers'
import { useLearningStore } from '@/stores/learning'

const props = defineProps<{
  mode: 'child' | 'parent'
  title?: string
  subtitle?: string
  chip?: string
  active?: string
  showColumns?: boolean
}>()

const route = useRoute()
const router = useRouter()
const store = useLearningStore()

type NavItem = { key: string; to: string; icon: string; label: string }

const textbookNav: NavItem[] = [
  { key: 'textbook', to: '/child/textbook', icon: '📘', label: '分类首页' },
  { key: 'listening', to: '/child/listen', icon: '🎧', label: '听力练习' },
  { key: 'speaking', to: '/child/speaking', icon: '🎤', label: '口语练习' },
  { key: 'game', to: '/child/word-game', icon: '🧩', label: '词汇练习' },
]

const assessmentNav: NavItem[] = [
  { key: 'assessment', to: '/child/assessment', icon: '✅', label: '开始测评' },
]
const readerNav: NavItem[] = [
  { key: 'reader', to: '/child/reader', icon: '📚', label: '打开绘本' },
]
const songsNav: NavItem[] = [
  { key: 'songs', to: '/child/songs', icon: '🎵', label: '歌曲列表' },
]

const trackNav: NavItem[] = TRACK_FEATURES.map((f) => ({
  key: f.key,
  to: f.path,
  icon: f.icon,
  label: f.name,
}))

const archiveNav: NavItem[] = [
  { key: 'archive', to: '/child/level-map', icon: '📊', label: '成长档案' },
]

const parentNav: NavItem[] = [
  { key: 'parent', to: '/parent', icon: '🏠', label: '首页' },
  { key: 'report', to: '/parent/weekly', icon: '📈', label: '报告' },
  { key: 'songs', to: '/parent/song-factory', icon: '🎵', label: '歌曲工厂' },
  { key: 'poc', to: '/poc', icon: '🧪', label: 'POC' },
]

const topTab = computed<TopTabId>(() => topTabFromPath(route.path))
const currentProduct = computed(() => productFromPath(route.path))

/** 超市首页 / 成长档案仅一项时不展示侧栏，避免与顶栏重复 */
const showSidebar = computed(() => {
  if (topTab.value === 'archive') return false
  if (topTab.value === 'market' && !currentProduct.value) return false
  return true
})

const sideGroups = computed(() => {
  if (topTab.value === 'track') {
    return [{ label: '学习跟踪', items: trackNav }]
  }
  if (topTab.value === 'archive') {
    return [{ label: '成长档案', items: archiveNav }]
  }
  const product = currentProduct.value
  if (product === 'textbook') return [{ label: PRODUCTS.textbook.name, items: textbookNav }]
  if (product === 'assessment') return [{ label: PRODUCTS.assessment.name, items: assessmentNav }]
  if (product === 'reader') return [{ label: PRODUCTS.reader.name, items: readerNav }]
  if (product === 'songs') return [{ label: PRODUCTS.songs.name, items: songsNav }]
  return []
})

const allSideItems = computed(() => sideGroups.value.flatMap((g) => g.items))

const activeKey = computed(() => {
  if (props.active === 'home' || props.active === 'market') return 'market'
  if (props.active) {
    const hit = allSideItems.value.find((i) => i.key === props.active)
    if (hit) return hit.key
  }
  const hit = allSideItems.value.find(
    (n) => route.path === n.to || (n.to !== '/child' && route.path.startsWith(n.to)),
  )
  return hit?.key ?? allSideItems.value[0]?.key ?? 'market'
})

const sideHint = computed(() => {
  if (topTab.value === 'track') {
    return { title: '学习跟踪', text: '学习任务 + 学习报告，一起看执行与证据。' }
  }
  if (topTab.value === 'archive') {
    return { title: '成长档案', text: '等级地图、课本主题与掌握清单。' }
  }
  const p = currentProduct.value
  if (p) return { title: PRODUCTS[p].name, text: PRODUCTS[p].blurb }
  return { title: '英语超市', text: '四个产品卡片入口；点进后再看分类或单页。' }
})

const mobileChips = computed(() => allSideItems.value)

const h5Tabs = [
  { id: 'market' as const, name: '超市', icon: '🏪', path: '/child' },
  { id: 'track' as const, name: '跟踪', icon: '📆', path: '/child/week-plan' },
  { id: 'archive' as const, name: '档案', icon: '📊', path: '/child/level-map' },
]

function go(to: string) {
  router.push(to)
}

function switchRole() {
  router.push(props.mode === 'child' ? '/parent' : '/child')
}
</script>

<template>
  <div v-if="mode === 'parent'" class="phone-wrap">
    <div class="phone-viewport">
      <div class="phone-status"><span>9:41</span><span>●●●  Wi-Fi  100%</span></div>
      <header class="phone-head">
        <div>
          <h1>AI Smart</h1>
          <span>儿童英语成长工作台 · 家长端</span>
        </div>
        <button type="button" class="switch-mini" @click="switchRole">孩子</button>
      </header>
      <div class="phone-content">
        <slot />
      </div>
      <div class="p-tabbar">
        <button
          v-for="item in parentNav"
          :key="item.to"
          type="button"
          class="p-tab"
          :class="{ on: item.key === (active || 'parent') }"
          @click="go(item.to)"
        >
          <strong>{{ item.icon }}</strong>{{ item.label }}
        </button>
        <button type="button" class="p-tab" @click="switchRole"><strong>👧</strong>孩子</button>
      </div>
    </div>
  </div>

  <div v-else class="pad-app h5-ready">
    <header class="pad-top">
      <div class="brand">
        <div class="brand-star">★</div>
        <div>
          <div class="brand-title">AI Smart</div>
          <div class="brand-sub">卡通闯关 · 快乐学英语</div>
        </div>
      </div>
      <div class="top-nav desk-only">
        <button
          v-for="tab in TOP_TABS"
          :key="tab.id"
          type="button"
          class="top-nav-item"
          :class="{ active: topTab === tab.id }"
          @click="go(tab.path)"
        >
          {{ tab.name }}
        </button>
      </div>
      <div class="top-user">
        <span class="pill">⭐ {{ store.verifiedCount * 20 + 40 }}</span>
        <span class="avatar">👧</span>
        <div class="desk-only">
          {{ store.child.nick }}
          <br />
          <span style="font-size: 11px; color: #7888a4">{{ store.child.age }}岁 · {{ store.child.gradeLabel }}</span>
        </div>
        <button type="button" class="button secondary parent-btn" @click="switchRole">家长</button>
      </div>
    </header>

    <!-- H5：产品内分类横滑 -->
    <div v-if="mobileChips.length" class="h5-chips">
      <button
        v-if="topTab === 'market' && currentProduct"
        type="button"
        class="h5-chip back"
        @click="go('/child')"
      >
        ← 超市
      </button>
      <button
        v-for="item in mobileChips"
        :key="item.key"
        type="button"
        class="h5-chip"
        :class="{ on: activeKey === item.key }"
        @click="go(item.to)"
      >
        <span>{{ item.icon }}</span>{{ item.label }}
      </button>
    </div>

    <div class="pad-body" :class="{ 'no-side': !showSidebar }">
      <aside v-if="showSidebar" class="sidebar desk-only">
        <button
          v-if="topTab === 'market' && currentProduct"
          type="button"
          class="side-entry back"
          @click="go('/child')"
        >
          <span class="side-icon">←</span>
          <span class="side-label">返回超市</span>
        </button>
        <template v-for="group in sideGroups" :key="group.label">
          <div class="side-group-label">{{ group.label }}</div>
          <button
            v-for="item in group.items"
            :key="item.key"
            type="button"
            class="side-entry"
            :class="{ active: activeKey === item.key }"
            @click="go(item.to)"
          >
            <span class="side-icon">{{ item.icon }}</span>
            <span class="side-label">{{ item.label }}</span>
          </button>
        </template>
        <div class="side-hint">
          <strong>{{ sideHint.title }}</strong>
          {{ sideHint.text }}
        </div>
      </aside>

      <main class="pad-content">
        <div v-if="title" class="page-head">
          <div>
            <div class="page-title">{{ title }}</div>
            <div v-if="subtitle" class="page-sub">{{ subtitle }}</div>
          </div>
          <div v-if="chip" class="head-chip">{{ chip }}</div>
        </div>

        <div v-if="showColumns !== false" class="columns">
          <div>
            <slot />
          </div>
          <div class="desk-only">
            <slot name="aside">
              <div class="stack">
                <div class="card">
                  <div class="card-title"><span class="emoji">🎯</span> 快捷入口</div>
                  <p class="tiny-note" style="margin: 12px 0">
                    顶栏：超市选产品 · 跟踪看任务/报告 · 档案看等级
                  </p>
                  <button class="button secondary" type="button" style="width: 100%; margin-bottom: 8px" @click="go('/child')">
                    英语超市
                  </button>
                  <button class="button light" type="button" style="width: 100%; margin-bottom: 8px" @click="go('/child/week-plan')">
                    学习跟踪
                  </button>
                  <button class="button light" type="button" style="width: 100%" @click="go('/child/level-map')">
                    成长档案
                  </button>
                </div>
              </div>
            </slot>
          </div>
        </div>
        <template v-else>
          <slot />
        </template>
      </main>
    </div>

    <!-- H5 底部主导航 -->
    <nav class="h5-tabbar" aria-label="主导航">
      <button
        v-for="tab in h5Tabs"
        :key="tab.id"
        type="button"
        class="h5-tab"
        :class="{ on: topTab === tab.id }"
        @click="go(tab.path)"
      >
        <strong>{{ tab.icon }}</strong>
        <span>{{ tab.name }}</span>
      </button>
    </nav>
  </div>
</template>

<style scoped>
.phone-wrap {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 16px;
  background: linear-gradient(130deg, #f7fbff 0%, #eef5ff 45%, #ebf0ff 100%);
}
.switch-mini {
  border: 0;
  background: #eaf3ff;
  color: #236ad4;
  border-radius: 12px;
  padding: 8px 10px;
  font-weight: 750;
}
.p-tab {
  border: 0;
  background: transparent;
}
.side-group-label {
  padding: 10px 14px 4px;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: #8a9bb8;
}
.side-entry {
  border: 0;
  background: transparent;
  color: #44587a;
  text-align: left;
  width: 100%;
  cursor: pointer;
}
.side-entry.active {
  background: #3478f6 !important;
  color: #fff !important;
  box-shadow: 0 6px 16px rgba(48, 103, 238, 0.2);
}
.side-entry.active .side-label,
.side-entry.active .side-icon {
  color: #fff !important;
}
.side-entry.back {
  margin-bottom: 4px;
  color: #3478f6;
  font-weight: 750;
}
.pad-body.no-side {
  grid-template-columns: minmax(0, 1fr) !important;
}
.parent-btn {
  padding: 8px 12px;
}
.h5-chips {
  display: none;
}
.h5-tabbar {
  display: none;
}

@media (max-width: 820px) {
  .desk-only {
    display: none !important;
  }
  .h5-chips {
    display: flex;
    gap: 8px;
    padding: 8px 12px 4px;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
  }
  .h5-chips::-webkit-scrollbar {
    display: none;
  }
  .h5-chip {
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: 36px;
    padding: 0 12px;
    border-radius: 999px;
    border: 2px solid #cfe1ff;
    background: #fff;
    color: #2f5f9f;
    font-family: var(--font-display, Fredoka, sans-serif);
    font-size: 13px;
    font-weight: 700;
  }
  .h5-chip.on {
    background: linear-gradient(145deg, #4d8ff8, #2f7cf6);
    border-color: #2f7cf6;
    color: #fff;
    box-shadow: 0 4px 0 #1f63d8;
  }
  .h5-chip.back {
    background: #fff8df;
    border-color: #ffe566;
    color: #9a6a00;
  }
  .h5-tabbar {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 40;
    padding: 8px 10px calc(8px + env(safe-area-inset-bottom, 0px));
    background: rgba(255, 255, 255, 0.96);
    border-top: 3px solid #dcebff;
    backdrop-filter: blur(10px);
  }
  .h5-tab {
    display: grid;
    gap: 2px;
    place-items: center;
    background: transparent;
    border: 0;
    color: #6b7f9e;
    font-family: var(--font-display, Fredoka, sans-serif);
    font-size: 11px;
    font-weight: 700;
    padding: 6px 4px;
  }
  .h5-tab strong {
    font-size: 20px;
    line-height: 1;
  }
  .h5-tab.on {
    color: #1f63d8;
  }
  .h5-tab.on span {
    background: #e8f2ff;
    border-radius: 999px;
    padding: 2px 8px;
  }
}
</style>
