import { createRouter, createWebHistory } from 'vue-router'
import { installPlatformGuard } from './platformGuard'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/child' },
    {
      path: '/child',
      name: 'child-home',
      component: () => import('@/views/child/HomeView.vue'),
    },
    {
      path: '/child/textbook',
      name: 'textbook-hub',
      component: () => import('@/views/child/TextbookHubView.vue'),
    },
    {
      path: '/child/assessment',
      name: 'assessment',
      component: () => import('@/views/child/AssessmentView.vue'),
    },
    {
      path: '/child/week-plan',
      name: 'week-plan',
      component: () => import('@/views/child/WeekPlanView.vue'),
    },
    {
      path: '/child/listen',
      name: 'listen',
      component: () => import('@/views/child/ListenView.vue'),
    },
    {
      path: '/child/songs',
      name: 'songs',
      component: () => import('@/views/child/SongsView.vue'),
    },
    {
      path: '/child/songs/:id',
      name: 'song-player',
      component: () => import('@/views/child/SongPlayerView.vue'),
    },
    {
      path: '/child/reader',
      name: 'reader',
      component: () => import('@/views/child/ReaderView.vue'),
    },
    {
      path: '/child/speaking',
      name: 'speaking',
      component: () => import('@/views/child/SpeakingView.vue'),
    },
    {
      path: '/child/word-game',
      name: 'word-game',
      component: () => import('@/views/child/WordGameView.vue'),
    },
    {
      path: '/child/level-map',
      name: 'level-map',
      component: () => import('@/views/child/LevelMapView.vue'),
    },
    {
      path: '/child/report',
      name: 'child-report',
      component: () => import('@/views/child/ReportView.vue'),
    },
    { path: '/child/archive', redirect: '/child/level-map' },
    {
      path: '/parent/login',
      name: 'platform-login',
      component: () => import('@/views/parent/PlatformLoginView.vue'),
    },
    {
      path: '/parent',
      name: 'parent-home',
      component: () => import('@/views/parent/ParentHomeView.vue'),
    },
    {
      path: '/parent/weekly',
      name: 'parent-weekly',
      component: () => import('@/views/parent/WeeklyReportView.vue'),
    },
    {
      path: '/parent/song-factory',
      name: 'song-factory',
      component: () => import('@/views/parent/SongFactoryView.vue'),
    },
    {
      path: '/poc',
      name: 'poc',
      component: () => import('@/views/PocLabView.vue'),
    },
  ],
})

installPlatformGuard(router)

export default router
