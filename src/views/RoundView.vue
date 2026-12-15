<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref, watch, watchEffect } from 'vue'
import {
  brokerInfoPrice,
  events,
  clueTypeNames,
  clueTypes,
  describeItem,
  itemId,
  itemName,
  EVENT_LAST_ROUND,
  GUARANTEED_BID_ROUND,
  MAX_BID,
  MAX_TRADE_PRICE,
  MIN_TRADE_PRICE,
  roundColors,
  roundNumbers,
  toRoundNumber,
  type ClueType,
  type RoundNumber,
  type TradeItem,
} from '@/data/game'
import ClueContent from '@/components/ClueContent.vue'
import FlipCard from '@/components/FlipCard.vue'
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

// The pop-up gets more frantic as time runs out: red timer from 1 minute,
// shaking from 30 seconds, violent shaking from 10 seconds.
const puzzleUrgency = computed(() => {
  if (event.value.kind !== 'puzzle' || game.puzzleStartedAt === null) return ''
  const s = puzzleSecondsLeft.value
  if (s <= 0 || s > 60) return ''
  if (s <= 10) return 'panic'
  if (s <= 30) return 'shake'
  return 'warn'
})

// Starting goes straight into the answer pop-up with the timer running.
function startPuzzle() {
  game.startPuzzle(round.value)
  now.value = Date.now()
  openPuzzle()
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

// The whole site takes the round's colour while on a round page.
watchEffect(() => {
  const root = document.documentElement.style
  root.setProperty('--primary', roundColors[round.value])
  root.setProperty('--page-bg', `color-mix(in srgb, ${roundColors[round.value]} 18%, #121212)`)
})
onUnmounted(() => {
  document.documentElement.style.removeProperty('--primary')
  document.documentElement.style.removeProperty('--page-bg')
})

// Card ids: 1 Bid, 2 Event, 3 Broker, 4 Trade. Left to right on screen they go Bid, Event,
// Broker, Trade, except in EVENT_LAST_ROUND where Event moves to the end, after Trade.
const cardOrder = computed(() => (round.value === EVENT_LAST_ROUND ? [1, 3, 4, 2] : [1, 2, 3, 4]))

function isCardDone(card: number): boolean {
  if (card === 1) return game.isBidDone(round.value)
  if (card === 2) return game.isEventDone(round.value, now.value)
  if (card === 3) return game.isBrokerDone(round.value)
  return true // Trade is optional, so it never holds up the card after it.
}

// Cards unlock one at a time, in screen order: each once the one before it is done.
// Locked cards show greyed out and face down.
const unlockedCards = computed(() => {
  const order = cardOrder.value
  let count = 1
  while (count < order.length && isCardDone(order[count - 1]!)) count++
  return order.slice(0, count)
})

// Cards start face down. Tapping one turns it edge-on, swaps sides while it's invisible,
// then turns it flat again. Works both ways. Resets on leaving the page.
const FLIP_HALF_MS = 250
const revealedCards = ref<number[]>([])
const turningCard = ref<number | null>(null)
watch(round, () => (revealedCards.value = []))

function flip(card: number) {
  turningCard.value = card
  setTimeout(() => {
    revealedCards.value = revealedCards.value.includes(card)
      ? revealedCards.value.filter((c) => c !== card)
      : [...revealedCards.value, card]
    turningCard.value = null
  }, FLIP_HALF_MS)
}

// When a card unlocks, slide it into view.
const carousel = ref<HTMLDivElement>()
watch(unlockedCards, async (cards, previous) => {
  const newCard = cards.find((c) => !previous.includes(c))
  if (newCard === undefined) return
  await nextTick()
  // Sections are written in id order, so card N is child N - 1.
  carousel.value!.children[newCard - 1]!.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
})

function formatAmount(amount: number): string {
  if (amount === 0) return '$0'
  return amount < 0 ? `-$${-amount}` : `+$${amount}`
}

function resultTone(amount: number): 'gain' | 'loss' | 'zero' {
  if (amount > 0) return 'gain'
  return amount < 0 ? 'loss' : 'zero'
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
    <div ref="carousel" class="carousel">
      <section :class="{ turning: turningCard === 1 }">
        <button v-if="!revealedCards.includes(1)" type="button" class="card-cover" @click="flip(1)">
          Bid
        </button>
        <button v-else type="button" class="card-turn" aria-label="Turn over" @click="flip(1)">
          ↺
        </button>
        <h2>Bid</h2>
        <div class="choices">
          <button type="button" :disabled="game.hasWonClue(round)" @click="openBid">
            {{ game.hasWonClue(round) ? 'Clue won' : 'Select Clue' }}
          </button>
        </div>
      </section>

      <section
        :class="{ locked: !unlockedCards.includes(2), turning: turningCard === 2 }"
        :style="{ order: cardOrder.indexOf(2) }"
        :inert="!unlockedCards.includes(2)"
      >
        <button v-if="!revealedCards.includes(2)" type="button" class="card-cover" @click="flip(2)">
          Event
        </button>
        <button v-else type="button" class="card-turn" aria-label="Turn over" @click="flip(2)">
          ↺
        </button>
        <h2>Event</h2>
        <p class="subheading">{{ event.title }}</p>
        <div>
          <template v-if="event.kind === 'puzzle'">
            <div v-if="round in game.eventAmounts" :class="['result', resultTone(game.eventAmounts[round]!)]">
              <span>{{ game.eventAmounts[round]! > 0 ? 'Correct' : 'Wrong answer' }}</span>
              <strong>{{ formatAmount(game.eventAmounts[round]!) }}</strong>
            </div>
            <div v-else-if="game.puzzleStartedAt === null" class="choices">
              <button type="button" @click="startPuzzle">Start</button>
            </div>
            <div v-else-if="puzzleSecondsLeft === 0" class="result zero">
              <span>Time's up</span>
              <strong>$0</strong>
            </div>
            <div v-else class="choices">
              <button type="button" @click="openPuzzle">Answer</button>
            </div>
          </template>
          <template v-else-if="event.kind === 'charge'">
            <div v-if="round in game.eventAmounts" :class="['result', resultTone(game.eventAmounts[round]!)]">
              <strong>{{ formatAmount(game.eventAmounts[round]!) }}</strong>
            </div>
            <template v-else>
              <div class="choices">
                <button type="button" @click="game.applyCharge(round)">
                  Start
                </button>
              </div>
            </template>
          </template>
          <div v-else-if="round in game.eventAmounts" :class="['result', resultTone(game.eventAmounts[round]!)]">
            <strong>{{ formatAmount(game.eventAmounts[round]!) }}</strong>
          </div>
          <div v-else class="choices">
            <button
              v-for="(outcome, index) in event.outcomes"
              :key="outcome.label"
              type="button"
              @click="openEvent(index)"
            >
              {{ outcome.label }} {{ formatAmount(outcome.amount) }}
            </button>
          </div>
        </div>
      </section>

      <section
        :class="{ locked: !unlockedCards.includes(3), turning: turningCard === 3 }"
        :style="{ order: cardOrder.indexOf(3) }"
        :inert="!unlockedCards.includes(3)"
      >
        <button v-if="!revealedCards.includes(3)" type="button" class="card-cover" @click="flip(3)">
          Omniscient Broker
        </button>
        <button v-else type="button" class="card-turn" aria-label="Turn over" @click="flip(3)">
          ↺
        </button>
        <h2>Omniscient Broker</h2>
        <div class="choices">
          <button
            type="button"
            :disabled="game.hasBought(brokerItem)"
            @click="brokerDialog!.showModal()"
          >
            {{ game.hasBought(brokerItem) ? 'Info bought' : `Buy info ($${brokerPrice})` }}
          </button>
          <button
            v-if="round === GUARANTEED_BID_ROUND"
            type="button"
            :disabled="game.guaranteedBidPrice !== null"
            @click="openGuaranteedBid"
          >
            {{
              game.guaranteedBidPrice === null
                ? 'Guaranteed Bid'
                : `Guaranteed Bid won ($${game.guaranteedBidPrice})`
            }}
          </button>
          <button v-if="!game.isBrokerDone(round)" type="button" @click="game.finishBroker(round)">Done</button>
        </div>
      </section>

      <section
        :class="{ locked: !unlockedCards.includes(4), turning: turningCard === 4 }"
        :style="{ order: cardOrder.indexOf(4) }"
        :inert="!unlockedCards.includes(4)"
      >
        <button v-if="!revealedCards.includes(4)" type="button" class="card-cover" @click="flip(4)">
          Trade
        </button>
        <button v-else type="button" class="card-turn" aria-label="Turn over" @click="flip(4)">
          ↺
        </button>
        <h2>Trade</h2>
        <div>
          <div class="choices">
            <button type="button" @click="openTrade('buy')">Buy clue</button>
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
        Use Guaranteed Bid
      </label>
      <PriceSlider v-if="!useGuaranteedBid" v-model="bidPrice" label="Your Final Bid" :min="0" :max="MAX_BID" />
      <p v-if="bidCost > game.money" class="error">Not enough money</p>
      <button
        type="button"
        :disabled="!bidClueType || bidCost > game.money"
        @click="bidConfirming = true"
      >
        Next
      </button>
      <button type="button" class="danger" @click="bidDialog!.close()">Cancel</button>
    </template>
    <template v-else>
      <h2>{{ clueTypeNames[bidClueType!] }} for ${{ bidCost }}?</h2>
      <button type="button" @click="confirmBid">Confirm</button>
      <button type="button" class="danger" @click="bidConfirming = false">Back</button>
    </template>
  </dialog>

  <dialog ref="puzzleDialog" :class="['trade-dialog', puzzleUrgency]">
    <template v-if="event.kind === 'puzzle' && game.puzzleStartedAt !== null">
      <template v-if="puzzleSecondsLeft > 0">
        <h2 class="puzzle-timer">{{ puzzleTimer }}</h2>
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
    <button type="button" :disabled="brokerPrice > game.money" @click="confirmBrokerInfo">
      Confirm
    </button>
    <button type="button" class="danger" @click="brokerDialog!.close()">Cancel</button>
  </dialog>

  <dialog ref="guaranteedBidDialog">
    <h2>Guaranteed Bid</h2>
    <label>
      Winning price
      <input v-model.number="guaranteedBidPrice" type="number" min="1" step="1" inputmode="numeric" />
    </label>
    <p v-if="guaranteedBidPrice > game.money" class="error">Not enough money</p>
    <button
      type="button"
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
      <FlipCard :key="itemId(revealedItem)">
        <article>
          <h3>{{ describeItem(revealedItem).title }}</h3>
          <ClueContent :clue="describeItem(revealedItem)" />
        </article>
      </FlipCard>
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

.round-page h1 {
  margin: 0 0 0.75rem;
  color: var(--accent);
  font-size: 2rem;
}

/* Not reached yet: greyed out and can't be tapped (inert), so it stays face down. */
.carousel > section.locked {
  opacity: 0.45;
  filter: grayscale(1);
}

/* The face-down side of a card: round colour with the card's name, covering the card. */
.carousel > section {
  position: relative;
}

.card-cover,
.card-cover:hover:not(:disabled) {
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: inherit;
  background: var(--primary);
  color: white;
  font-size: 1.75rem;
  font-weight: 700;
}

/* Small button in the top corner of a face-up card that turns it face down again. */
.card-turn,
.card-turn:hover:not(:disabled) {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  min-height: 0;
  width: 2.5rem;
  height: 2.5rem;
  padding: 0;
  border-radius: 50%;
  background: none;
  color: var(--accent);
  font-size: 1.5rem;
}

/* Flip: turns edge-on (turning), sides swap, then turns back flat. Keep in sync with FLIP_HALF_MS. */
.carousel > section {
  transition: transform 0.25s ease-in-out;
}

.carousel > section.turning {
  transform: perspective(1000px) rotateY(90deg);
}

/* Event result: a big amount in a coloured box. */
.result {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  padding: 1.25rem;
  border-radius: 10px;
  text-align: center;
  font-weight: 600;
}

.result strong {
  font-size: 2.5rem;
  line-height: 1.1;
}

.result.gain {
  background: #173a26;
  color: #7fd6a0;
}

.result.loss {
  background: #4a1f1b;
  color: #f29b91;
}

.result.zero {
  background: #2a2a2a;
  color: #bbb;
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
  color: #ff6b5e;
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
  border: 1px solid var(--border);
  border-radius: 8px;
  cursor: pointer;
}

.option input {
  flex-shrink: 0;
  width: 1.25rem;
  height: 1.25rem;
  margin: 0;
  padding: 0;
  accent-color: var(--accent);
}

.option:has(input:checked) {
  border-color: var(--accent);
  background: var(--primary-tint);
  font-weight: 600;
}

.option:has(input:disabled) {
  opacity: 0.5;
  cursor: not-allowed;
}


/* Puzzle timer urgency (see puzzleUrgency). */
.warn .puzzle-timer,
.shake .puzzle-timer,
.panic .puzzle-timer {
  color: #ff4d4d;
}

.shake {
  animation: shake 0.5s ease-in-out infinite;
}

.shake .puzzle-timer {
  animation: pulse 1s ease-in-out infinite;
}

.panic {
  box-shadow: 0 0 40px 8px rgba(255, 40, 40, 0.6);
  animation: shake-hard 0.25s linear infinite;
}

.panic .puzzle-timer {
  font-size: 3rem;
  animation: pulse 0.5s ease-in-out infinite;
}

@keyframes shake {
  0%,
  100% {
    transform: translate(0, 0);
  }
  25% {
    transform: translate(-3px, 1px) rotate(-0.5deg);
  }
  75% {
    transform: translate(3px, -1px) rotate(0.5deg);
  }
}

@keyframes shake-hard {
  0%,
  100% {
    transform: translate(0, 0);
  }
  20% {
    transform: translate(-8px, 4px) rotate(-1.5deg);
  }
  40% {
    transform: translate(7px, -5px) rotate(1.5deg);
  }
  60% {
    transform: translate(-6px, -3px) rotate(-1deg);
  }
  80% {
    transform: translate(8px, 3px) rotate(1deg);
  }
}

@keyframes pulse {
  50% {
    transform: scale(1.12);
  }
}
</style>
