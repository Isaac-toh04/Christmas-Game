<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { roundNumbers, roundPasswords, toTeam, type RoundNumber } from '@/data/game'
import { useGameStore } from '@/stores/game'

const props = defineProps<{ team: string }>()
const team = computed(() => toTeam(props.team))
const router = useRouter()
const game = useGameStore()

const dialog = ref<HTMLDialogElement>()
const selectedRound = ref<RoundNumber>(1)
const passwordInput = ref('')
const wrongPassword = ref(false)

function goToRound(round: RoundNumber) {
  router.push(`/team/${team.value}/round/${round}`)
}

function selectRound(round: RoundNumber) {
  if (game.isUnlocked(round)) {
    goToRound(round)
    return
  }
  selectedRound.value = round
  passwordInput.value = ''
  wrongPassword.value = false
  dialog.value!.showModal()
}

function unlock() {
  if (passwordInput.value !== roundPasswords[selectedRound.value]) {
    wrongPassword.value = true
    return
  }
  game.unlockRound(selectedRound.value)
  dialog.value!.close()
  goToRound(selectedRound.value)
}
</script>

<template>
  <h1>{{ team }} team</h1>
  <h2>Choose a round</h2>
  <ul>
    <li v-for="round in roundNumbers" :key="round">
      <button type="button" @click="selectRound(round)">Round {{ round }}</button>
    </li>
  </ul>

  <dialog ref="dialog">
    <form @submit.prevent="unlock">
      <h2>Round {{ selectedRound }}</h2>
      <label>
        Password
        <input v-model="passwordInput" type="password" autofocus />
      </label>
      <p v-if="wrongPassword">Wrong password.</p>
      <button type="button" @click="dialog!.close()">Cancel</button>
      <button type="submit">Unlock</button>
    </form>
  </dialog>
</template>
