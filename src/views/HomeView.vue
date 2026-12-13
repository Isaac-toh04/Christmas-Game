<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/game'

const router = useRouter()
const game = useGameStore()

function start() {
  game.startGame()
  router.replace('/rounds')
}
</script>

<template>
  <h1 class="site-title">Christmas Mystery</h1>
  <ul class="team-list">
    <li>
      <button type="button" @click="start">Start game</button>
    </li>
  </ul>
</template>
