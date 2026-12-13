<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { RESET_PASSWORD, roundNumbers, roundPasswords, type RoundNumber } from '@/data/game'
import { useGameStore } from '@/stores/game'

const router = useRouter()
const game = useGameStore()

const dialog = ref<HTMLDialogElement>()
const selectedRound = ref<RoundNumber>(1)
const passwordInput = ref('')
const wrongPassword = ref(false)

function goToRound(round: RoundNumber) {
  router.push(`/round/${round}`)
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

const resetDialog = ref<HTMLDialogElement>()
const resetPasswordInput = ref('')
const wrongResetPassword = ref(false)

function openResetDialog() {
  resetPasswordInput.value = ''
  wrongResetPassword.value = false
  resetDialog.value!.showModal()
}

function resetGame() {
  if (resetPasswordInput.value !== RESET_PASSWORD) {
    wrongResetPassword.value = true
    return
  }
  resetDialog.value!.close()
  game.reset()
  router.replace('/')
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
  <div class="round-select">
    <h1>Select Round</h1>
    <!-- Swipe left and right between the rounds. -->
    <div class="carousel">
      <section v-for="round in roundNumbers" :key="round">
        <h2>Round {{ round }}</h2>
        <div class="choices">
          <button type="button" @click="selectRound(round)">
            {{ game.isUnlocked(round) ? 'Open' : 'Unlock with password' }}
          </button>
        </div>
      </section>
    </div>
  </div>
  <button type="button" class="host-reset" @click="openResetDialog">Reset game</button>

  <dialog ref="dialog">
    <form @submit.prevent="unlock">
      <h2>Round {{ selectedRound }}</h2>
      <label>
        Password
        <input v-model="passwordInput" type="password" autofocus />
      </label>
      <p v-if="wrongPassword">Wrong password.</p>
      <button type="submit">Unlock</button>
      <button type="button" class="danger" @click="dialog!.close()">Cancel</button>
    </form>
  </dialog>

  <dialog ref="resetDialog">
    <form @submit.prevent="resetGame">
      <h2>Reset game?</h2>
      <p>This wipes the money and all clues on this device. Host only.</p>
      <label>
        Host password
        <input v-model="resetPasswordInput" type="password" />
      </label>
      <p v-if="wrongResetPassword">Wrong password.</p>
      <button type="submit">Reset game</button>
      <button type="button" class="danger" @click="resetDialog!.close()">Cancel</button>
    </form>
  </dialog>
</template>

<style scoped>
/* Fill the space above the reset link; the carousel takes whatever is left. */
.round-select {
  flex: 1;
  display: flex;
  flex-direction: column;
}
</style>
