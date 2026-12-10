<script setup lang="ts">
import { computed } from 'vue'
import { clues, sections, toRoundNumber, toTeam } from '@/data/game'
import { useGameStore } from '@/stores/game'

const props = defineProps<{ team: string; round: string }>()
const team = computed(() => toTeam(props.team))
const round = computed(() => toRoundNumber(props.round))
const roundClues = computed(() => clues[team.value][round.value])
const game = useGameStore()

// Investigate clues stay hidden until revealed, one at a time in the order listed in game.ts.
const revealedInvestigateClues = computed(() =>
  roundClues.value.Investigate.filter((clue) => game.isRevealed(clue.id)),
)
const nextInvestigateClue = computed(() =>
  roundClues.value.Investigate.find((clue) => !game.isRevealed(clue.id)),
)
</script>

<template>
  <RouterLink :to="`/team/${team}`">Back to rounds</RouterLink>
  <h1>{{ team }} team: Round {{ round }}</h1>
  <section v-for="section in sections" :key="section">
    <h2>{{ section }}</h2>

    <template v-if="section === 'Investigate'">
      <button
        v-if="nextInvestigateClue"
        type="button"
        :disabled="game.points < 1"
        @click="game.investigate(nextInvestigateClue.id)"
      >
        Investigate (1 point)
      </button>
      <p v-else>No more clues to investigate.</p>
      <article v-for="clue in revealedInvestigateClues" :key="clue.id">
        <h3>{{ clue.title }}</h3>
        <p>{{ clue.text }}</p>
      </article>
    </template>

    <template v-else>
      <p v-if="roundClues[section].length === 0">No clues yet.</p>
      <article v-for="clue in roundClues[section]" :key="clue.id">
        <h3>{{ clue.title }}</h3>
        <p>{{ clue.text }}</p>
      </article>
    </template>
  </section>
</template>
