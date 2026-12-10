<script setup lang="ts">
import { useGameStore } from '@/stores/game'

const game = useGameStore()
</script>

<template>
  <header v-if="game.team">{{ game.team }} team · {{ game.points }} points</header>
  <main>
    <RouterView />
  </main>
</template>
