import { ref, watch } from 'vue'
import { defineStore } from 'pinia'
import type { RoundNumber, Team } from '@/data/game'

const STORAGE_KEY = 'game-state'
const STARTING_POINTS = 10

interface SavedState {
  team: Team | null
  unlockedRounds: RoundNumber[]
  points: number
  revealedClueIds: string[]
}

const NEW_GAME: SavedState = { team: null, unlockedRounds: [], points: STARTING_POINTS, revealedClueIds: [] }

// Starts from a new game and overwrites it with whatever was saved, so any field
// added to SavedState later still gets its starting value on browsers with older saves.
function load(): SavedState {
  const saved = localStorage.getItem(STORAGE_KEY)
  return { ...NEW_GAME, ...(saved ? JSON.parse(saved) : {}) }
}

// Game metadata shared by every page. Saved in the browser so a refresh keeps it.
export const useGameStore = defineStore('game', () => {
  const saved = load()
  const team = ref<Team | null>(saved.team)
  const unlockedRounds = ref<RoundNumber[]>(saved.unlockedRounds)
  const points = ref(saved.points)
  const revealedClueIds = ref<string[]>(saved.revealedClueIds)

  watch(
    [team, unlockedRounds, points, revealedClueIds],
    () => {
      const state: SavedState = {
        team: team.value,
        unlockedRounds: unlockedRounds.value,
        points: points.value,
        revealedClueIds: revealedClueIds.value,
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

  // Investigating costs 1 point and reveals the clue.
  function investigate(clueId: string): void {
    if (isRevealed(clueId)) throw new Error(`Clue already revealed: ${clueId}`)
    spendPoints(1)
    revealedClueIds.value.push(clueId)
  }

  return {
    team,
    unlockedRounds,
    points,
    revealedClueIds,
    chooseTeam,
    isUnlocked,
    unlockRound,
    addPoints,
    spendPoints,
    isRevealed,
    investigate,
  }
})
