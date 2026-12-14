<script setup lang="ts">
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import ClueLog from '@/components/ClueLog.vue'
import NightBackdrop from '@/components/NightBackdrop.vue'
import SnowFall from '@/components/SnowFall.vue'
import { useGameStore } from '@/stores/game'

const game = useGameStore()
const route = useRoute()
const cluesDialog = ref<HTMLDialogElement>()

function openClues() {
  cluesDialog.value!.showModal()
  // showModal focuses the Close button at the bottom, which scrolls down; start at the top instead.
  cluesDialog.value!.scrollTop = 0
}
</script>

<template>
  <NightBackdrop />
  <SnowFall />
  <!-- A new key per page replays the page-enter animation on every page change. -->
  <main :key="route.path" class="page">
    <RouterView />
  </main>
  <template v-if="game.started">
    <nav class="bottom-bar">
      <span>${{ game.money }}</span>
      <button type="button" @click="openClues">My clues</button>
    </nav>

    <dialog ref="cluesDialog">
      <h2>My clues</h2>
      <ClueLog />
      <button type="button" @click="cluesDialog!.close()">Close</button>
    </dialog>
  </template>
</template>

<style>
/* Each page slides up and fades in when it opens. Sits above the snow. */
.page {
  position: relative;
  z-index: 1;
  animation: page-in 0.35s ease-out;
}

@keyframes page-in {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
</style>
