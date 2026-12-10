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
    { path: '/team/:team', component: RoundSelectView, props: true },
    {
      path: '/team/:team/round/:round',
      component: RoundView,
      props: true,
      // Typing a locked round's URL directly sends you back to round select.
      beforeEnter: (to) => {
        if (!useGameStore().isUnlocked(toRoundNumber(String(to.params.round)))) {
          return `/team/${String(to.params.team)}`
        }
      },
    },
  ],
})

// Before a team is chosen, only team select is allowed.
// After, team select and other teams' pages send you to your own team.
router.beforeEach((to) => {
  const { team } = useGameStore()
  if (!team) return to.path === '/' ? true : '/'
  if (to.path === '/' || to.params.team !== team) return `/team/${team}`
})

export default router
