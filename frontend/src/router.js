import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

export const CATEGORY_IDS = ['car', 'scooter', 'travel', 'fire', 'health', 'life']
const categoryGuard = (to) => (CATEGORY_IDS.includes(to.params.category) ? true : { name: 'not-found', params: { pathMatch: to.path.split('/').slice(1) } })

export const routes = [
  { path: '/', name: 'home', component: () => import('@/views/HomeView.vue'), meta: { nav: 'home', theme: 'dark' } },
  { path: '/select', name: 'select', component: () => import('@/views/SelectView.vue'), meta: { nav: 'select' } },
  { path: '/quote/:category', name: 'quote', component: () => import('@/views/QuoteView.vue'), beforeEnter: categoryGuard, meta: { nav: 'select' } },
  { path: '/compare/:category', name: 'compare', component: () => import('@/views/CompareView.vue'), beforeEnter: categoryGuard, meta: { nav: 'compare' } },
  { path: '/compare', name: 'compare-entry', component: () => import('@/views/CompareEntryView.vue'), meta: { nav: 'compare' } },
  { path: '/recommend/:category', name: 'recommend', component: () => import('@/views/RecommendView.vue'), beforeEnter: categoryGuard, meta: { nav: 'compare' } },
  { path: '/decision/:category', name: 'decision', component: () => import('@/views/DecisionView.vue'), beforeEnter: categoryGuard, meta: { nav: 'compare' } },
  { path: '/checkout/:category', name: 'checkout', component: () => import('@/views/CheckoutView.vue'), beforeEnter: categoryGuard, meta: { nav: 'compare' } },
  { path: '/checkout/success/:orderId', name: 'checkout-success', component: () => import('@/views/CheckoutSuccessView.vue'), meta: { requiresAuth: true } },
  { path: '/member', name: 'member', component: () => import('@/views/MemberView.vue'), meta: { requiresAuth: true, nav: 'member' } },
  { path: '/reports/:id', name: 'report', component: () => import('@/views/ReportView.vue'), meta: { requiresAuth: true, nav: 'member' } },
  { path: '/login', name: 'login', component: () => import('@/views/LoginView.vue'), meta: { nav: 'member' } },
  { path: '/glossary', name: 'glossary', component: () => import('@/views/GlossaryView.vue'), meta: { nav: 'glossary' } },
  { path: '/data-sources', name: 'data-sources', component: () => import('@/views/DataSourcesView.vue') },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/NotFoundView.vue') },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.hash) return { el: to.hash, top: 100 }
    if (to.path === from.path) return false
    return { top: 0 }
  },
})

// 主題：首頁深色、其他頁面米色。導航一開始就切換，讓配色漸變與舊頁面淡出同時進行（樣式見 main.css --iw-*）
export function applyTheme(route) {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.theme = route.meta.theme || 'light'
}

// 登入檢查＋主題切換；測試中的 router 也透過這個函式安裝相同的守衛
export function installGuards(r) {
  r.beforeEach((to) => {
    if (to.meta.requiresAuth) {
      const auth = useAuthStore()
      if (!auth.user) return { name: 'login', query: { redirect: to.fullPath } }
    }
    applyTheme(to)
    return true
  })
}
installGuards(router)

export default router
