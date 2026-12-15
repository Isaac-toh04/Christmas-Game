<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  clueTypes,
  describeItem,
  itemId,
  RESET_PASSWORD,
  roundNumbers,
  roundPasswords,
  type RoundNumber,
  type TradeItem,
} from '@/data/game'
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

// Host panel: fix a team's money or hand them a clue. Asks for the host password each time it opens.
const hostDialog = ref<HTMLDialogElement>()
const hostPasswordInput = ref('')
const wrongHostPassword = ref(false)
const hostUnlocked = ref(false)
const moneyAmount = ref<number | ''>('')
// A whole number of at least $1, or null while the box is empty or invalid.
const validAmount = computed(() => {
  const amount = moneyAmount.value
  return amount !== '' && Number.isInteger(amount) && amount >= 1 ? amount : null
})
const giveItemId = ref('')
const removeItemId = ref('')

// Every clue and broker info in the game.
const allItems = roundNumbers.flatMap((round): TradeItem[] => [
  ...clueTypes.map((clueType): TradeItem => ({ kind: 'clue', round, clueType })),
  { kind: 'broker', round },
])
const givableItems = computed(() => allItems.filter((item) => !game.hasBought(item)))
const removableItems = computed(() => allItems.filter((item) => game.hasBought(item)))

function openHostDialog() {
  hostPasswordInput.value = ''
  wrongHostPassword.value = false
  hostUnlocked.value = false
  moneyAmount.value = ''
  giveItemId.value = ''
  removeItemId.value = ''
  hostDialog.value!.showModal()
}

function unlockHost() {
  if (hostPasswordInput.value !== RESET_PASSWORD) {
    wrongHostPassword.value = true
    return
  }
  hostUnlocked.value = true
}

function addHostMoney() {
  if (validAmount.value === null) throw new Error(`Invalid amount: ${moneyAmount.value}`)
  game.addMoney(validAmount.value)
  moneyAmount.value = ''
}

function removeHostMoney() {
  if (validAmount.value === null) throw new Error(`Invalid amount: ${moneyAmount.value}`)
  game.spendMoney(validAmount.value)
  moneyAmount.value = ''
}

function giveClue() {
  const item = givableItems.value.find((i) => itemId(i) === giveItemId.value)
  if (!item) throw new Error(`Nothing to give with id "${giveItemId.value}"`)
  game.giveItem(item)
  giveItemId.value = ''
}

function removeClue() {
  const item = removableItems.value.find((i) => itemId(i) === removeItemId.value)
  if (!item) throw new Error(`Nothing to remove with id "${removeItemId.value}"`)
  game.removeItem(item)
  removeItemId.value = ''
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
  <div class="host-links">
    <button type="button" class="host-reset" @click="openHostDialog">Host Panel</button>
    <button type="button" class="host-reset" @click="openResetDialog">Reset game</button>
  </div>

  <dialog ref="hostDialog">
    <form v-if="!hostUnlocked" @submit.prevent="unlockHost">
      <h2>Host Panel</h2>
      <label>
        Host password
        <input v-model="hostPasswordInput" type="password" />
      </label>
      <p v-if="wrongHostPassword">Wrong password.</p>
      <button type="submit">Open</button>
      <button type="button" class="danger" @click="hostDialog!.close()">Cancel</button>
    </form>
    <div v-else>
      <h2>Host Panel</h2>
      <p class="host-money">${{ game.money }}</p>
      <label>
        Amount
        <input v-model.number="moneyAmount" type="number" min="1" step="1" inputmode="numeric" />
      </label>
      <div class="host-row">
        <button type="button" :disabled="validAmount === null" @click="addHostMoney">Add</button>
        <button type="button" :disabled="validAmount === null || validAmount > game.money" @click="removeHostMoney">
          Remove
        </button>
      </div>
      <label>
        Give clue
        <select v-model="giveItemId">
          <option value="" disabled>Choose</option>
          <option v-for="item in givableItems" :key="itemId(item)" :value="itemId(item)">
            {{ describeItem(item).title }}
          </option>
        </select>
      </label>
      <button type="button" class="host-wide" :disabled="giveItemId === ''" @click="giveClue">Give</button>
      <label>
        Remove clue
        <select v-model="removeItemId">
          <option value="" disabled>Choose</option>
          <option v-for="item in removableItems" :key="itemId(item)" :value="itemId(item)">
            {{ describeItem(item).title }}
          </option>
        </select>
      </label>
      <button type="button" class="host-wide" :disabled="removeItemId === ''" @click="removeClue">Remove</button>
      <button type="button" class="danger" @click="hostDialog!.close()">Close</button>
    </div>
  </dialog>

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

/* Host and Reset game sit together at the bottom right, just above My clues. */
.host-links {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: auto;
}

.host-money {
  margin: 0 0 0.5rem;
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--accent);
}

.host-row {
  display: flex;
  gap: 0.5rem;
}

.host-row button {
  flex: 1;
}

.host-row,
.host-wide {
  width: 100%;
  margin-bottom: 0.75rem;
}
</style>
