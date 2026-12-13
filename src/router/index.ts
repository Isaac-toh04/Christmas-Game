import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import RoundSelectView from '@/views/RoundSelectView.vue'
import RoundView from '@/views/RoundView.vue'
import { toRoundNumber } from '@/data/game'
import { useGameStore } from '@/stores/game'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: HomeView },
    { path: '/rounds', component: RoundSelectView },
    {
      path: '/round/:round',
      component: RoundView,
      props: true,
      // Typing a locked round's URL directly sends you back to round select.
      beforeEnter: (to) => {
        if (!useGameStore().isUnlocked(toRoundNumber(String(to.params.round)))) return '/rounds'
      },
    },
  ],
})

// Before the game starts, only the start page is allowed. After, the start page sends you to round select.
router.beforeEach((to) => {
  const { started } = useGameStore()
  if (!started) return to.path === '/' ? true : '/'
  if (to.path === '/') return '/rounds'
})

export default router
