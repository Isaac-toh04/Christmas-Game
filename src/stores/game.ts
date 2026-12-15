import { ref, watch } from 'vue'
import { defineStore } from 'pinia'
import {
  brokerInfoPrice,
  events,
  describeItem,
  itemId,
  GUARANTEED_BID_ROUND,
  MAX_BID,
  MAX_TRADE_PRICE,
  MIN_TRADE_PRICE,
  type ClueType,
  type RoundNumber,
  type TradeItem,
} from '@/data/game'

// Bump the number when the saved shape changes, so older saves are ignored instead of crashing.
const STORAGE_KEY = 'game-state-v2'
const STARTING_MONEY = 100 // Placeholder: starting amount not decided yet.

export interface Purchase {
  round: RoundNumber
  item: TradeItem
  price: number
}

// A clue won in the live auction, recorded by the team after the host announces it.
export interface WonClue {
  round: RoundNumber
  clueType: ClueType
  price: number
  usedGuaranteedBid: boolean
}

export interface Sale {
  round: RoundNumber
  price: number
}

interface SavedState {
  started: boolean
  unlockedRounds: RoundNumber[]
  money: number
  wonClues: WonClue[]
  purchases: Purchase[]
  sales: Sale[]
  // Rounds whose broker info was bought from the broker.
  brokerInfoRounds: RoundNumber[]
  // What was paid for the round 2 guaranteed bid, or null if this team didn't win it.
  guaranteedBidPrice: number | null
  // Per round: the money change applied from the event. Missing means not applied.
  eventAmounts: Partial<Record<RoundNumber, number>>
  // When the puzzle event's timer started (ms since 1970), or null if not started.
  puzzleStartedAt: number | null
  // Rounds where the team pressed Done on the Omniscient Broker card.
  brokerDoneRounds: RoundNumber[]
  // Clues and broker info the host handed out from the Host panel.
  givenItems: TradeItem[]
}

const NEW_GAME: SavedState = {
  started: false,
  unlockedRounds: [],
  money: STARTING_MONEY,
  wonClues: [],
  purchases: [],
  sales: [],
  brokerInfoRounds: [],
  guaranteedBidPrice: null,
  eventAmounts: {},
  puzzleStartedAt: null,
  brokerDoneRounds: [],
  givenItems: [],
}

// Starts from a new game and overwrites it with whatever was saved, so any field
// added to SavedState later still gets its starting value on browsers with older saves.
function load(): SavedState {
  const saved = localStorage.getItem(STORAGE_KEY)
  // Clone so pushing to these arrays later never changes NEW_GAME itself.
  return { ...structuredClone(NEW_GAME), ...(saved ? JSON.parse(saved) : {}) }
}

// Game metadata shared by every page. Saved in the browser so a refresh keeps it.
export const useGameStore = defineStore('game', () => {
  const saved = load()
  const started = ref(saved.started)
  const unlockedRounds = ref<RoundNumber[]>(saved.unlockedRounds)
  const money = ref(saved.money)
  const wonClues = ref<WonClue[]>(saved.wonClues)
  const purchases = ref<Purchase[]>(saved.purchases)
  const sales = ref<Sale[]>(saved.sales)
  const brokerInfoRounds = ref<RoundNumber[]>(saved.brokerInfoRounds)
  const guaranteedBidPrice = ref(saved.guaranteedBidPrice)
  const eventAmounts = ref(saved.eventAmounts)
  const puzzleStartedAt = ref(saved.puzzleStartedAt)
  const brokerDoneRounds = ref<RoundNumber[]>(saved.brokerDoneRounds)
  const givenItems = ref<TradeItem[]>(saved.givenItems)

  watch(
    [started, unlockedRounds, money, wonClues, purchases, sales, brokerInfoRounds, guaranteedBidPrice, eventAmounts, puzzleStartedAt, brokerDoneRounds, givenItems],
    () => {
      const state: SavedState = {
        started: started.value,
        unlockedRounds: unlockedRounds.value,
        money: money.value,
        wonClues: wonClues.value,
        purchases: purchases.value,
        sales: sales.value,
        brokerInfoRounds: brokerInfoRounds.value,
        guaranteedBidPrice: guaranteedBidPrice.value,
        eventAmounts: eventAmounts.value,
        puzzleStartedAt: puzzleStartedAt.value,
        brokerDoneRounds: brokerDoneRounds.value,
        givenItems: givenItems.value,
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    },
    { deep: true },
  )

  function startGame(): void {
    started.value = true
  }

  function isUnlocked(round: RoundNumber): boolean {
    return unlockedRounds.value.includes(round)
  }

  function unlockRound(round: RoundNumber): void {
    if (!isUnlocked(round)) unlockedRounds.value.push(round)
  }

  function addMoney(amount: number): void {
    money.value += amount
  }

  function spendMoney(amount: number): void {
    if (amount > money.value) throw new Error(`Not enough money: have $${money.value}, need $${amount}`)
    money.value -= amount
  }

  // Buying this round's info straight from the broker, at the broker's price.
  function buyBrokerInfo(round: RoundNumber): void {
    if (hasBought({ kind: 'broker', round })) throw new Error(`Round ${round} broker info already bought`)
    spendMoney(brokerInfoPrice[round])
    brokerInfoRounds.value.push(round)
  }

  // Applying one outcome of the round's event. Only one per round.
  function applyEvent(round: RoundNumber, outcomeIndex: number): void {
    if (round in eventAmounts.value) throw new Error(`Event already applied in round ${round}`)
    const event = events[round]
    if (event.kind !== 'outcomes') throw new Error(`Round ${round} event has no outcomes`)
    const outcome = event.outcomes[outcomeIndex]
    if (!outcome) throw new Error(`Round ${round} event has no outcome ${outcomeIndex}`)
    if (outcome.amount < 0) spendMoney(-outcome.amount)
    else addMoney(outcome.amount)
    eventAmounts.value[round] = outcome.amount
  }

  // A charge event takes its amount as soon as the team presses Start. Only once.
  function applyCharge(round: RoundNumber): void {
    const event = events[round]
    if (event.kind !== 'charge') throw new Error(`Round ${round} event is not a charge`)
    if (round in eventAmounts.value) throw new Error(`Event already applied in round ${round}`)
    // Never below $0: a team that can't pay the full amount pays what it has.
    const charged = Math.min(event.amount, money.value)
    spendMoney(charged)
    eventAmounts.value[round] = -charged
  }

  function puzzleEvent(round: RoundNumber) {
    const event = events[round]
    if (event.kind !== 'puzzle') throw new Error(`Round ${round} event is not a puzzle`)
    return event
  }

  // Starting the puzzle's timer. Only once.
  function startPuzzle(round: RoundNumber): void {
    puzzleEvent(round)
    if (puzzleStartedAt.value !== null) throw new Error('Puzzle already started')
    puzzleStartedAt.value = Date.now()
  }

  // Seconds left on the puzzle timer; 0 once time is up.
  function puzzleSecondsLeft(round: RoundNumber, now: number): number {
    if (puzzleStartedAt.value === null) throw new Error('Puzzle not started')
    const elapsed = Math.floor((now - puzzleStartedAt.value) / 1000)
    return Math.max(0, puzzleEvent(round).seconds - elapsed)
  }

  // One answer per team, within the time limit. Only the correct answer earns the reward.
  function answerPuzzle(round: RoundNumber, choice: string): void {
    const event = puzzleEvent(round)
    if (round in eventAmounts.value) throw new Error(`Event already applied in round ${round}`)
    if (puzzleSecondsLeft(round, Date.now()) === 0) throw new Error('Time is up')
    const amount = choice === event.answer ? event.reward : 0
    addMoney(amount)
    eventAmounts.value[round] = amount
  }

  // Recording that this team won the round 2 guaranteed bid in the live auction, and what it paid.
  function winGuaranteedBid(round: RoundNumber, price: number): void {
    if (round !== GUARANTEED_BID_ROUND) throw new Error(`The guaranteed bid is only offered in round ${GUARANTEED_BID_ROUND}`)
    if (guaranteedBidPrice.value !== null) throw new Error('Guaranteed bid already won')
    if (!Number.isInteger(price) || price < 1) throw new Error(`Price must be a whole number of at least $1, got ${price}`)
    spendMoney(price)
    guaranteedBidPrice.value = price
  }

  function checkPrice(price: number): void {
    if (!Number.isInteger(price) || price < MIN_TRADE_PRICE || price > MAX_TRADE_PRICE) {
      throw new Error(`Price must be a whole number from $${MIN_TRADE_PRICE} to $${MAX_TRADE_PRICE}, got ${price}`)
    }
  }

  // A won guaranteed bid that hasn't been used on a clue yet.
  function hasGuaranteedBid(): boolean {
    return guaranteedBidPrice.value !== null && !wonClues.value.some((w) => w.usedGuaranteedBid)
  }

  // A team stops bidding once it has won a clue in a round.
  function hasWonClue(round: RoundNumber): boolean {
    return wonClues.value.some((w) => w.round === round)
  }

  // Recording a clue won in the live auction. A guaranteed bid makes it free.
  function winClue(round: RoundNumber, clueType: ClueType, price: number, useGuaranteedBid: boolean): void {
    if (hasWonClue(round)) throw new Error(`Already won a clue in round ${round}`)
    const item: TradeItem = { kind: 'clue', round, clueType }
    if (hasBought(item)) throw new Error(`Already have ${describeItem(item).title}`)
    if (useGuaranteedBid && !hasGuaranteedBid()) throw new Error('No unused guaranteed bid')
    const paid = useGuaranteedBid ? 0 : price
    if (!Number.isInteger(paid) || paid < 0 || paid > MAX_BID) {
      throw new Error(`Bid must be a whole number from $0 to $${MAX_BID}, got ${paid}`)
    }
    spendMoney(paid)
    wonClues.value.push({ round, clueType, price: paid, usedGuaranteedBid: useGuaranteedBid })
  }

  // Owned already: won in the auction, bought in Trade, or (for broker info) bought from the broker.
  function hasBought(item: TradeItem): boolean {
    if (item.kind === 'broker' && brokerInfoRounds.value.includes(item.round)) return true
    if (item.kind === 'clue' && wonClues.value.some((w) => w.round === item.round && w.clueType === item.clueType)) {
      return true
    }
    if (givenItems.value.some((g) => itemId(g) === itemId(item))) return true
    return purchases.value.some((p) => itemId(p.item) === itemId(item))
  }

  // Host panel: hand this team a clue or broker info for free, to fix a mistake.
  function giveItem(item: TradeItem): void {
    if (hasBought(item)) throw new Error(`Already have ${describeItem(item).title}`)
    givenItems.value.push(item)
  }

  // Host panel: take a clue or broker info away, however the team got it. No money changes hands.
  function removeItem(item: TradeItem): void {
    if (!hasBought(item)) throw new Error(`Team doesn't have ${describeItem(item).title}`)
    const id = itemId(item)
    if (item.kind === 'clue') {
      wonClues.value = wonClues.value.filter((w) => !(w.round === item.round && w.clueType === item.clueType))
    } else {
      brokerInfoRounds.value = brokerInfoRounds.value.filter((r) => r !== item.round)
    }
    purchases.value = purchases.value.filter((p) => itemId(p.item) !== id)
    givenItems.value = givenItems.value.filter((g) => itemId(g) !== id)
  }

  // Buying from another team: pay them in person, and the clue or broker info shows up here.
  // Broker info can be from this round or an earlier one; a clue only from this round.
  function buyClue(round: RoundNumber, item: TradeItem, price: number): void {
    if (item.kind === 'clue' && item.round !== round) throw new Error(`Can only buy round ${round} clues now`)
    if (item.kind === 'broker' && item.round > round) throw new Error(`Round ${item.round} broker info is not out yet`)
    if (hasBought(item)) throw new Error(`Already bought ${describeItem(item).title}`)
    checkPrice(price)
    spendMoney(price)
    purchases.value.push({ round, item, price })
  }

  // Selling to another team: they pay in person, and the money is added here.
  function sellClue(round: RoundNumber, price: number): void {
    checkPrice(price)
    addMoney(price)
    sales.value.push({ round, price })
  }

  // Each card in a round is shown only once the one before it is done. Trade is last, so it has no check.
  function isBidDone(round: RoundNumber): boolean {
    return hasWonClue(round)
  }

  // Done once the team taps an outcome (every team taps one), or the puzzle timer runs out.
  function isEventDone(round: RoundNumber, now: number): boolean {
    if (round in eventAmounts.value) return true
    return events[round].kind === 'puzzle' && puzzleStartedAt.value !== null && puzzleSecondsLeft(round, now) === 0
  }

  // Done once the team buys the broker's info, or taps Done to skip it.
  function isBrokerDone(round: RoundNumber): boolean {
    return brokerInfoRounds.value.includes(round) || brokerDoneRounds.value.includes(round)
  }

  function finishBroker(round: RoundNumber): void {
    if (isBrokerDone(round)) throw new Error(`Broker already done in round ${round}`)
    brokerDoneRounds.value.push(round)
  }

  // Back to a brand-new game: not started, starting money, nothing unlocked or decided.
  function reset(): void {
    const fresh = structuredClone(NEW_GAME)
    started.value = fresh.started
    unlockedRounds.value = fresh.unlockedRounds
    money.value = fresh.money
    wonClues.value = fresh.wonClues
    purchases.value = fresh.purchases
    sales.value = fresh.sales
    brokerInfoRounds.value = fresh.brokerInfoRounds
    guaranteedBidPrice.value = fresh.guaranteedBidPrice
    eventAmounts.value = fresh.eventAmounts
    puzzleStartedAt.value = fresh.puzzleStartedAt
    brokerDoneRounds.value = fresh.brokerDoneRounds
    givenItems.value = fresh.givenItems
  }

  return {
    reset,
    started,
    unlockedRounds,
    money,
    wonClues,
    purchases,
    sales,
    brokerInfoRounds,
    guaranteedBidPrice,
    eventAmounts,
    puzzleStartedAt,
    brokerDoneRounds,
    givenItems,
    giveItem,
    removeItem,
    isBidDone,
    isEventDone,
    isBrokerDone,
    finishBroker,
    startGame,
    isUnlocked,
    unlockRound,
    addMoney,
    spendMoney,
    buyBrokerInfo,
    winGuaranteedBid,
    applyEvent,
    applyCharge,
    startPuzzle,
    puzzleSecondsLeft,
    answerPuzzle,
    hasGuaranteedBid,
    hasWonClue,
    winClue,
    hasBought,
    buyClue,
    sellClue,
  }
})
