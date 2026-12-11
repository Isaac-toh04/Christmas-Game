import { ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { brokerOptions, clues, TRADE_COST, type BrokerChoice, type RoundNumber, type Team } from '@/data/game'

const STORAGE_KEY = 'game-state'
const STARTING_POINTS = 10

interface SavedState {
  team: Team | null
  unlockedRounds: RoundNumber[]
  points: number
  revealedClueIds: string[]
  passedClueIds: string[]
  // Per round: the team traded with, or null for no trade. Missing means not decided yet.
  trades: Partial<Record<RoundNumber, Team | null>>
  // Per round: what was picked from the Omniscient Broker. Missing means not decided yet.
  brokerChoices: Partial<Record<RoundNumber, BrokerChoice>>
}

const NEW_GAME: SavedState = {
  team: null,
  unlockedRounds: [],
  points: STARTING_POINTS,
  revealedClueIds: [],
  passedClueIds: [],
  trades: {},
  brokerChoices: {},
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
  const team = ref<Team | null>(saved.team)
  const unlockedRounds = ref<RoundNumber[]>(saved.unlockedRounds)
  const points = ref(saved.points)
  const revealedClueIds = ref<string[]>(saved.revealedClueIds)
  const passedClueIds = ref<string[]>(saved.passedClueIds)
  const trades = ref(saved.trades)
  const brokerChoices = ref(saved.brokerChoices)

  watch(
    [team, unlockedRounds, points, revealedClueIds, passedClueIds, trades, brokerChoices],
    () => {
      const state: SavedState = {
        team: team.value,
        unlockedRounds: unlockedRounds.value,
        points: points.value,
        revealedClueIds: revealedClueIds.value,
        passedClueIds: passedClueIds.value,
        trades: trades.value,
        brokerChoices: brokerChoices.value,
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    },
    { deep: true },
  )

  // A team can only be chosen once.
  function chooseTeam(chosen: Team): void {
    if (team.value) throw new Error(`Team already chosen: ${team.value}`)
    team.value = chosen
  }

  function isUnlocked(round: RoundNumber): boolean {
    return unlockedRounds.value.includes(round)
  }

  function unlockRound(round: RoundNumber): void {
    if (!isUnlocked(round)) unlockedRounds.value.push(round)
  }

  function addPoints(amount: number): void {
    points.value += amount
  }

  function spendPoints(amount: number): void {
    if (amount > points.value) throw new Error(`Not enough points: have ${points.value}, need ${amount}`)
    points.value -= amount
  }

  function isRevealed(clueId: string): boolean {
    return revealedClueIds.value.includes(clueId)
  }

  function isPassed(clueId: string): boolean {
    return passedClueIds.value.includes(clueId)
  }

  function isDecided(clueId: string): boolean {
    return isRevealed(clueId) || isPassed(clueId)
  }

  // Investigating costs 1 point and reveals the clue.
  function investigate(clueId: string): void {
    if (isDecided(clueId)) throw new Error(`Clue already decided: ${clueId}`)
    spendPoints(1)
    revealedClueIds.value.push(clueId)
  }

  // Passing costs nothing, and the clue is skipped for good.
  function pass(clueId: string): void {
    if (isDecided(clueId)) throw new Error(`Clue already decided: ${clueId}`)
    passedClueIds.value.push(clueId)
  }

  // Each round goes in order: Investigate, then Omniscient Broker, then Trade Clues.
  function isInvestigateDone(round: RoundNumber): boolean {
    if (!team.value) throw new Error('No team chosen')
    return isDecided(clues[team.value][round].id)
  }

  function hasBroker(round: RoundNumber): boolean {
    return brokerOptions[round].length > 0
  }

  function isBrokerDone(round: RoundNumber): boolean {
    return !hasBroker(round) || round in brokerChoices.value
  }

  function chooseBroker(round: RoundNumber, choice: BrokerChoice): void {
    if (!isInvestigateDone(round)) throw new Error(`Finish Investigate in round ${round} first`)
    if (!hasBroker(round)) throw new Error(`No broker in round ${round}`)
    if (isBrokerDone(round)) throw new Error(`Broker already decided for round ${round}`)
    if (!brokerOptions[round].includes(choice)) throw new Error(`${choice} is not offered in round ${round}`)
    if (choice === 'buy-info') spendPoints(1)
    if (choice === 'skip-trade') {
      addPoints(1)
      trades.value[round] = null
    }
    brokerChoices.value[round] = choice
  }

  function tradeCost(round: RoundNumber): number {
    return brokerChoices.value[round] === 'free-trade' ? 0 : TRADE_COST
  }

  function hasDecidedTrade(round: RoundNumber): boolean {
    return round in trades.value
  }

  // Trading shows the chosen team's clue for this round. One trade per round.
  function trade(round: RoundNumber, withTeam: Team | null): void {
    if (!isInvestigateDone(round)) throw new Error(`Finish Investigate in round ${round} first`)
    if (!isBrokerDone(round)) throw new Error(`Finish Omniscient Broker in round ${round} first`)
    if (hasDecidedTrade(round)) throw new Error(`Trade already decided for round ${round}`)
    if (withTeam === team.value) throw new Error('Cannot trade with your own team')
    if (!withTeam && brokerChoices.value[round] === 'free-trade') throw new Error('A free trade must be used')
    if (withTeam) spendPoints(tradeCost(round))
    trades.value[round] = withTeam
  }

  // Back to a brand-new game: no team, starting points, nothing unlocked or decided.
  function reset(): void {
    const fresh = structuredClone(NEW_GAME)
    team.value = fresh.team
    unlockedRounds.value = fresh.unlockedRounds
    points.value = fresh.points
    revealedClueIds.value = fresh.revealedClueIds
    passedClueIds.value = fresh.passedClueIds
    trades.value = fresh.trades
    brokerChoices.value = fresh.brokerChoices
  }

  return {
    reset,
    team,
    unlockedRounds,
    points,
    revealedClueIds,
    passedClueIds,
    trades,
    brokerChoices,
    chooseTeam,
    isUnlocked,
    unlockRound,
    addPoints,
    spendPoints,
    isRevealed,
    isPassed,
    isDecided,
    investigate,
    pass,
    isInvestigateDone,
    hasBroker,
    isBrokerDone,
    chooseBroker,
    tradeCost,
    hasDecidedTrade,
    trade,
  }
})
