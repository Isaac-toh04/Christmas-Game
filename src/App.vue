<script setup lang="ts">
import { ref } from 'vue'
import ClueLog from '@/components/ClueLog.vue'
import { useGameStore } from '@/stores/game'

const game = useGameStore()
const cluesDialog = ref<HTMLDialogElement>()

function openClues() {
  cluesDialog.value!.showModal()
  // showModal focuses the Close button at the bottom, which scrolls down; start at the top instead.
  cluesDialog.value!.scrollTop = 0
}
</script>

<template>
  <main>
    <RouterView />
  </main>
  <template v-if="game.team">
    <nav class="bottom-bar">
      <span>{{ game.team }} team · {{ game.points }} points</span>
      <button type="button" @click="openClues">My clues</button>
    </nav>

    <dialog ref="cluesDialog">
      <h2>My clues</h2>
      <ClueLog />
      <button type="button" @click="cluesDialog!.close()">Close</button>
    </dialog>
  </template>
</template>
