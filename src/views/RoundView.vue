<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  brokerInfo,
  brokerLabels,
  brokerOptions,
  clues,
  teams,
  toRoundNumber,
  toTeam,
  type BrokerChoice,
  type Team,
} from '@/data/game'
import { useGameStore } from '@/stores/game'

const props = defineProps<{ team: string; round: string }>()
const team = computed(() => toTeam(props.team))
const round = computed(() => toRoundNumber(props.round))
const clue = computed(() => clues[team.value][round.value])
const game = useGameStore()

const brokerChoice = computed(() => game.brokerChoices[round.value])
const brokerResults: Record<Exclude<BrokerChoice, 'buy-info'>, string> = {
  'free-trade': 'Your trade this round is free.',
  'skip-trade': 'You took +1 point and gave up trading this round.',
}
const tradeCost = computed(() => game.tradeCost(round.value))

const otherTeams = computed(() => teams.filter((t) => t !== team.value))
const tradedWith = computed(() => game.trades[round.value])
const tradeDialog = ref<HTMLDialogElement>()
// The team picked in the pop-up, waiting for confirmation. null while still picking.
const pendingTradeTeam = ref<Team | null>(null)

function openTradeDialog() {
  pendingTradeTeam.value = null
  tradeDialog.value!.showModal()
}

function confirmTrade() {
  game.trade(round.value, pendingTradeTeam.value!)
  tradeDialog.value!.close()
}
</script>

<template>
  <div class="round-page">
    <h1>{{ team }} team: Round {{ round }}</h1>

    <!-- Swipe left and right between the three sections. -->
    <div class="carousel">
      <section>
        <h2>Investigate</h2>
        <div v-if="!game.isDecided(clue.id)" class="choices">
          <button
            type="button"
            class="light-green"
            :disabled="game.points < 1"
            @click="game.investigate(clue.id)"
          >
            Investigate (-1 point)
          </button>
          <button type="button" @click="game.pass(clue.id)">Pass (0 points)</button>
        </div>
        <article v-else-if="game.isRevealed(clue.id)">
          <h3>{{ clue.title }}</h3>
          <p>{{ clue.text }}</p>
        </article>
        <p v-else>You passed on this round's clue.</p>
      </section>

      <section>
        <h2>Omniscient Broker</h2>
        <p v-if="!game.hasBroker(round)">This round has no broker.</p>
        <p v-else-if="!game.isInvestigateDone(round)">Finish Investigate first.</p>
        <div v-else-if="!brokerChoice" class="choices">
          <button
            v-for="option in brokerOptions[round]"
            :key="option"
            type="button"
            :class="{ 'light-green': option === 'buy-info' }"
            :disabled="option === 'buy-info' && game.points < 1"
            @click="game.chooseBroker(round, option)"
          >
            {{ brokerLabels[option] }}
          </button>
        </div>
        <article v-else-if="brokerChoice === 'buy-info'">
          <h3>Broker info</h3>
          <p>{{ brokerInfo[round as 1 | 2] }}</p>
        </article>
        <p v-else>{{ brokerResults[brokerChoice] }}</p>
      </section>

      <section>
        <h2>Trade Clues</h2>
        <p v-if="!game.isInvestigateDone(round)">Finish Investigate first.</p>
        <p v-else-if="!game.isBrokerDone(round)">Finish Omniscient Broker first.</p>
        <div v-else-if="!game.hasDecidedTrade(round)" class="choices">
          <button
            type="button"
            :class="{ 'light-green': tradeCost > 0 }"
            :disabled="game.points < tradeCost"
            @click="openTradeDialog"
          >
            Trade ({{ tradeCost === 0 ? '0 points' : `-${tradeCost} point${tradeCost === 1 ? '' : 's'}` }})
          </button>
          <button
            type="button"
            :disabled="brokerChoice === 'free-trade'"
            @click="game.trade(round, null)"
          >
            No trade
          </button>
        </div>
        <article v-else-if="tradedWith">
          <h3>From {{ tradedWith }} team: {{ clues[tradedWith][round].title }}</h3>
          <p>{{ clues[tradedWith][round].text }}</p>
        </article>
        <p v-else-if="brokerChoice === 'skip-trade'">You gave up trading this round.</p>
        <p v-else>You chose not to trade this round.</p>
      </section>
    </div>
    <button type="button" class="back" @click="$router.push(`/team/${team}`)">← Back to rounds</button>
  </div>

  <dialog ref="tradeDialog">
    <template v-if="!pendingTradeTeam">
      <h2>Trade with which team?</h2>
      <p>You will see their Round {{ round }} clue.</p>
      <button
        v-for="otherTeam in otherTeams"
        :key="otherTeam"
        type="button"
        @click="pendingTradeTeam = otherTeam"
      >
        {{ otherTeam }}
      </button>
      <button type="button" class="danger" @click="tradeDialog!.close()">Cancel</button>
    </template>
    <template v-else>
      <h2>Trade with {{ pendingTradeTeam }} team?</h2>
      <p v-if="tradeCost > 0">This costs {{ tradeCost }} point{{ tradeCost === 1 ? '' : 's' }}.</p>
      <p>You can only trade once per round. This can't be undone.</p>
      <button type="button" @click="confirmTrade">Confirm trade</button>
      <button type="button" class="danger" @click="pendingTradeTeam = null">Back</button>
    </template>
  </dialog>
</template>

<style scoped>
/* Fill the space below the header; the carousel takes whatever is left. */
.round-page {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.carousel {
  flex: 1;
  margin-bottom: 1rem;
  display: flex;
  gap: 1rem;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
}

.carousel > section {
  flex: 0 0 100%;
  box-sizing: border-box;
  scroll-snap-align: start;
  margin: 0;
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
}

/* Header at the top of the card, content centred in the space below it. */
.carousel > section > h2 {
  margin: 0.5rem 0 1rem;
}

.carousel > section > h2 + * {
  margin-block: auto;
}
</style>
