import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import RoundSelectView from '@/views/RoundSelectView.vue'
import RoundView from '@/views/RoundView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: HomeView },
    { path: '/team/:team', component: RoundSelectView, props: true },
    { path: '/team/:team/round/:round', component: RoundView, props: true },
  ],
})

export default router
