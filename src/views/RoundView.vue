<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import {
  brokerInfoPrice,
  events,
  clueTypeNames,
  clueTypes,
  describeItem,
  itemId,
  itemName,
  GUARANTEED_BID_ROUND,
  MAX_BID,
  MAX_TRADE_PRICE,
  MIN_TRADE_PRICE,
  roundNumbers,
  toRoundNumber,
  type ClueType,
  type RoundNumber,
  type TradeItem,
} from '@/data/game'
import { useGameStore } from '@/stores/game'
import PriceSlider from '@/components/PriceSlider.vue'

const props = defineProps<{ round: string }>()
const round = computed(() => toRoundNumber(props.round))

const game = useGameStore()



// Buy options: this round's clues, or broker info from this round or an earlier one.
const clueItems = computed<TradeItem[]>(() =>
  clueTypes.map((clueType) => ({ kind: 'clue', round: round.value, clueType })),
)
const brokerItems = computed<TradeItem[]>(() =>
  roundNumbers.filter((r) => r <= round.value).map((r: RoundNumber) => ({ kind: 'broker', round: r })),
)

// One pop-up for both buying and selling.
const tradeDialog = ref<HTMLDialogElement>()
const mode = ref<'buy' | 'sell'>('buy')
const buyKind = ref<TradeItem['kind'] | null>(null)
const pickedItem = ref<TradeItem | null>(null)
const price = ref(MIN_TRADE_PRICE)

function openTrade(chosenMode: 'buy' | 'sell') {
  mode.value = chosenMode
  buyKind.value = null
  pickedItem.value = null
  price.value = MIN_TRADE_PRICE
  tradeDialog.value!.showModal()
}

function pickKind(kind: TradeItem['kind']) {
  buyKind.value = kind
  pickedItem.value = null
}

// After buying, the clue is shown once in a pop-up. Afterwards it lives in My clues.
const revealDialog = ref<HTMLDialogElement>()
const revealedItem = ref<TradeItem | null>(null)

function reveal(item: TradeItem) {
  revealedItem.value = item
  revealDialog.value!.showModal()
}

// Bid: the auction runs in person. Afterwards the team records the clue it won and the winning bid.
const bidDialog = ref<HTMLDialogElement>()
const bidClueType = ref<ClueType | null>(null)
const bidPrice = ref(0)
const useGuaranteedBid = ref(false)
// Second step: the team checks its pick before it is saved, since it can't be undone.
const bidConfirming = ref(false)
const bidCost = computed(() => (useGuaranteedBid.value ? 0 : bidPrice.value))

function openBid() {
  bidClueType.value = null
  bidPrice.value = 0
  useGuaranteedBid.value = false
  bidConfirming.value = false
  bidDialog.value!.showModal()
}

function confirmBid() {
  bidDialog.value!.close()
  game.winClue(round.value, bidClueType.value!, bidPrice.value, useGuaranteedBid.value)
  reveal({ kind: 'clue', round: round.value, clueType: bidClueType.value! })
}

// Event: the host runs it; the team applies the outcome it got, after confirming.
const event = computed(() => events[round.value])
const eventDialog = ref<HTMLDialogElement>()
const eventOutcomeIndex = ref(0)
const eventOutcome = computed(() => {
  if (event.value.kind !== 'outcomes') throw new Error(`Round ${round.value} event has no outcomes`)
  return event.value.outcomes[eventOutcomeIndex.value]!
})

function openEvent(index: number) {
  eventOutcomeIndex.value = index
  eventDialog.value!.showModal()
}

function confirmEvent() {
  eventDialog.value!.close()
  game.applyEvent(round.value, eventOutcomeIndex.value)
}

// Puzzle event: a start button runs the timer; one answer before time is up.
const now = ref(Date.now())
const clock = setInterval(() => (now.value = Date.now()), 1000)
onUnmounted(() => clearInterval(clock))

const puzzleChoice = ref<string | null>(null)
const puzzleSecondsLeft = computed(() => game.puzzleSecondsLeft(round.value, now.value))
const puzzleTimer = computed(() => {
  const s = puzzleSecondsLeft.value
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
})

function startPuzzle() {
  game.startPuzzle(round.value)
  now.value = Date.now()
}

const puzzleDialog = ref<HTMLDialogElement>()

function openPuzzle() {
  puzzleChoice.value = null
  puzzleDialog.value!.showModal()
}

function submitPuzzle() {
  puzzleDialog.value!.close()
  game.answerPuzzle(round.value, puzzleChoice.value!)
}

function formatAmount(amount: number): string {
  return amount < 0 ? `-$${-amount}` : `+$${amount}`
}

// Omniscient Broker: buy this round's info, and in round 2 record winning the guaranteed bid.
const brokerItem = computed<TradeItem>(() => ({ kind: 'broker', round: round.value }))
const brokerPrice = computed(() => brokerInfoPrice[round.value])
const brokerDialog = ref<HTMLDialogElement>()

function confirmBrokerInfo() {
  brokerDialog.value!.close()
  game.buyBrokerInfo(round.value)
  reveal(brokerItem.value)
}

const guaranteedBidDialog = ref<HTMLDialogElement>()
const guaranteedBidPrice = ref(1)

function openGuaranteedBid() {
  guaranteedBidPrice.value = 1
  guaranteedBidDialog.value!.showModal()
}

function confirmGuaranteedBid() {
  guaranteedBidDialog.value!.close()
  game.winGuaranteedBid(round.value, guaranteedBidPrice.value)
}

function confirmTrade() {
  tradeDialog.value!.close()
  if (mode.value === 'sell') {
    game.sellClue(round.value, price.value)
    return
  }
  game.buyClue(round.value, pickedItem.value!, price.value)
  reveal(pickedItem.value!)
}
</script>

<template>
  <div class="round-page">
    <h1>Round {{ round }}</h1>

    <!-- Swipe left and right between the sections. -->
    <div class="carousel">
      <section>
        <h2>Bid</h2>
        <div class="choices">
          <button type="button" class="light-green" :disabled="game.hasWonClue(round)" @click="openBid">
            {{ game.hasWonClue(round) ? 'Clue won' : 'Select Clue' }}
          </button>
        </div>
      </section>

      <section>
        <h2>Event</h2>
        <p class="subheading">{{ event.title }}</p>
        <div>
          <template v-if="event.kind === 'puzzle'">
            <p v-if="round in game.eventAmounts">
              {{ game.eventAmounts[round]! > 0 ? `Correct ${formatAmount(game.eventAmounts[round]!)}` : 'Wrong answer' }}
            </p>
            <div v-else-if="game.puzzleStartedAt === null" class="choices">
              <button type="button" @click="startPuzzle">Start</button>
            </div>
            <p v-else-if="puzzleSecondsLeft === 0">Time's up</p>
            <div v-else class="choices">
              <button type="button" @click="openPuzzle">Answer</button>
            </div>
          </template>
          <template v-else-if="event.kind === 'charge'">
            <p v-if="round in game.eventAmounts">Applied: {{ formatAmount(game.eventAmounts[round]!) }}</p>
            <template v-else>
              <p v-if="event.amount > game.money" class="error">Not enough money</p>
              <div class="choices">
                <button
                  type="button"
                  class="light-green"
                  :disabled="event.amount > game.money"
                  @click="game.applyCharge(round)"
                >
                  Start
                </button>
              </div>
            </template>
          </template>
          <p v-else-if="round in game.eventAmounts">Applied: {{ formatAmount(game.eventAmounts[round]!) }}</p>
          <div v-else class="choices">
            <button
              v-for="(outcome, index) in event.outcomes"
              :key="outcome.label"
              type="button"
              :class="{ 'light-green': outcome.amount < 0 }"
              @click="openEvent(index)"
            >
              {{ outcome.label }} {{ formatAmount(outcome.amount) }}
            </button>
          </div>
        </div>
      </section>

      <section>
        <h2>Omniscient Broker</h2>
        <div class="choices">
          <button
            type="button"
            class="light-green"
            :disabled="game.hasBought(brokerItem)"
            @click="brokerDialog!.showModal()"
          >
            {{ game.hasBought(brokerItem) ? 'Info bought' : `Buy info ($${brokerPrice})` }}
          </button>
          <button
            v-if="round === GUARANTEED_BID_ROUND"
            type="button"
            class="light-green"
            :disabled="game.guaranteedBidPrice !== null"
            @click="openGuaranteedBid"
          >
            {{
              game.guaranteedBidPrice === null
                ? 'Won guaranteed bid'
                : `Guaranteed bid won ($${game.guaranteedBidPrice})`
            }}
          </button>
        </div>
      </section>

      <section>
        <h2>Trade</h2>
        <div>
          <div class="choices">
            <button type="button" class="light-green" @click="openTrade('buy')">Buy clue</button>
            <button type="button" @click="openTrade('sell')">Sell clue</button>
          </div>
        </div>
      </section>
    </div>
    <button type="button" class="back" @click="$router.push('/rounds')">← Back to rounds</button>
  </div>

  <dialog ref="tradeDialog" class="trade-dialog">
    <h2>{{ mode === 'buy' ? 'Buy a clue' : 'Sell a clue' }}</h2>
    <template v-if="mode === 'buy'">
      <fieldset>
        <legend>What are you buying?</legend>
        <label class="option">
          <input type="radio" :checked="buyKind === 'clue'" @change="pickKind('clue')" />
          Round {{ round }} clue
        </label>
        <label class="option">
          <input type="radio" :checked="buyKind === 'broker'" @change="pickKind('broker')" />
          Omniscient Broker info
        </label>
      </fieldset>
      <fieldset v-if="buyKind">
        <legend>{{ buyKind === 'clue' ? 'Select Clue' : 'Select Round' }}</legend>
        <label
          v-for="item in buyKind === 'clue' ? clueItems : brokerItems"
          :key="itemId(item)"
          class="option"
        >
          <input v-model="pickedItem" type="radio" :value="item" :disabled="game.hasBought(item)" />
          {{ itemName(item) }}
          <span v-if="game.hasBought(item)"> (already bought)</span>
        </label>
      </fieldset>
    </template>
    <PriceSlider v-model="price" label="Price" :min="MIN_TRADE_PRICE" :max="MAX_TRADE_PRICE" />
    <p v-if="mode === 'buy' && price > game.money" class="error">Not enough money</p>
    <button
      type="button"
      :class="{ 'light-green': mode === 'buy' }"
      :disabled="mode === 'buy' && (!pickedItem || price > game.money)"
      @click="confirmTrade"
    >
      Confirm
    </button>
    <button type="button" class="danger" @click="tradeDialog!.close()">Cancel</button>
  </dialog>

  <dialog ref="bidDialog" class="trade-dialog">
    <template v-if="!bidConfirming">
      <h2>Select Clue</h2>
      <fieldset>
        <label v-for="item in clueItems" :key="itemId(item)" class="option">
          <input
            v-model="bidClueType"
            type="radio"
            :value="item.kind === 'clue' ? item.clueType : null"
            :disabled="game.hasBought(item)"
          />
          {{ itemName(item) }}
        </label>
      </fieldset>
      <label v-if="game.hasGuaranteedBid()" class="option">
        <input v-model="useGuaranteedBid" type="checkbox" />
        Use guaranteed bid
      </label>
      <PriceSlider v-if="!useGuaranteedBid" v-model="bidPrice" label="Your Final Bid" :min="0" :max="MAX_BID" />
      <p v-if="bidCost > game.money" class="error">Not enough money</p>
      <button
        type="button"
        class="light-green"
        :disabled="!bidClueType || bidCost > game.money"
        @click="bidConfirming = true"
      >
        Next
      </button>
      <button type="button" class="danger" @click="bidDialog!.close()">Cancel</button>
    </template>
    <template v-else>
      <h2>{{ clueTypeNames[bidClueType!] }} for ${{ bidCost }}?</h2>
      <button type="button" class="light-green" @click="confirmBid">Confirm</button>
      <button type="button" class="danger" @click="bidConfirming = false">Back</button>
    </template>
  </dialog>

  <dialog ref="puzzleDialog" class="trade-dialog">
    <template v-if="event.kind === 'puzzle' && game.puzzleStartedAt !== null">
      <template v-if="puzzleSecondsLeft > 0">
        <h2>{{ puzzleTimer }}</h2>
        <fieldset>
          <label v-for="option in event.options" :key="option" class="option">
            <input v-model="puzzleChoice" type="radio" :value="option" />
            {{ option }}
          </label>
        </fieldset>
        <button type="button" :disabled="!puzzleChoice" @click="submitPuzzle">Submit</button>
      </template>
      <h2 v-else>Time's up</h2>
      <button type="button" class="danger" @click="puzzleDialog!.close()">Cancel</button>
    </template>
  </dialog>

  <dialog ref="eventDialog">
    <template v-if="event.kind === 'outcomes'">
      <h2>{{ eventOutcome.label }}: {{ formatAmount(eventOutcome.amount) }}?</h2>
      <p v-if="-eventOutcome.amount > game.money" class="error">Not enough money</p>
      <button type="button" :disabled="-eventOutcome.amount > game.money" @click="confirmEvent">Confirm</button>
      <button type="button" class="danger" @click="eventDialog!.close()">Cancel</button>
    </template>
  </dialog>

  <dialog ref="brokerDialog">
    <h2>Buy Round {{ round }} broker info?</h2>
    <p v-if="brokerPrice > game.money" class="error">Not enough money</p>
    <button type="button" class="light-green" :disabled="brokerPrice > game.money" @click="confirmBrokerInfo">
      Confirm
    </button>
    <button type="button" class="danger" @click="brokerDialog!.close()">Cancel</button>
  </dialog>

  <dialog ref="guaranteedBidDialog">
    <h2>Guaranteed bid</h2>
    <label>
      Winning price
      <input v-model.number="guaranteedBidPrice" type="number" min="1" step="1" inputmode="numeric" />
    </label>
    <p v-if="guaranteedBidPrice > game.money" class="error">Not enough money</p>
    <button
      type="button"
      class="light-green"
      :disabled="!Number.isInteger(guaranteedBidPrice) || guaranteedBidPrice < 1 || guaranteedBidPrice > game.money"
      @click="confirmGuaranteedBid"
    >
      Confirm
    </button>
    <button type="button" class="danger" @click="guaranteedBidDialog!.close()">Cancel</button>
  </dialog>

  <dialog ref="revealDialog">
    <template v-if="revealedItem">
      <h2>New clue</h2>
      <article>
        <h3>{{ describeItem(revealedItem).title }}</h3>
        <p>{{ describeItem(revealedItem).text }}</p>
      </article>
      <button type="button" @click="revealDialog!.close()">Close</button>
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
</style>

<style scoped>
/* Buy/sell pop-up: big, one option per line, full-width price slider. */
.trade-dialog {
  width: min(95vw, 560px);
  max-height: 90dvh;
}

dialog fieldset {
  margin: 0 0 1rem;
  border: none;
  padding: 0;
}

dialog label {
  display: block;
  margin-bottom: 0.75rem;
}

.error {
  color: #c0392b;
  font-weight: 600;
}

dialog legend {
  margin-bottom: 0.5rem;
  font-weight: 600;
}

/* Each choice is a tappable row with the radio on the left; the picked one is highlighted. */
.option {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
  padding: 0.75rem 1rem;
  border: 1px solid #ccc;
  border-radius: 8px;
  cursor: pointer;
}

.option input {
  flex-shrink: 0;
  width: 1.25rem;
  height: 1.25rem;
  margin: 0;
  padding: 0;
  accent-color: #2f6f4f;
}

.option:has(input:checked) {
  border-color: #2f6f4f;
  background: #eaf4ee;
  font-weight: 600;
}

.option:has(input:disabled) {
  opacity: 0.5;
  cursor: not-allowed;
}

</style>
