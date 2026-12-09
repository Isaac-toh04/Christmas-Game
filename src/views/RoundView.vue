<script setup lang="ts">
import { computed } from 'vue'
import { clues, sections, toRoundNumber, toTeam } from '@/data/game'

const props = defineProps<{ team: string; round: string }>()
const team = computed(() => toTeam(props.team))
const round = computed(() => toRoundNumber(props.round))
const roundClues = computed(() => clues[team.value][round.value])
</script>

<template>
  <RouterLink :to="`/team/${team}`">Back to rounds</RouterLink>
  <h1>Team {{ team }}: Round {{ round }}</h1>
  <section v-for="section in sections" :key="section">
    <h2>{{ section }}</h2>
    <p v-if="roundClues[section].length === 0">No clues yet.</p>
    <article v-for="clue in roundClues[section]" :key="clue.id">
      <h3>{{ clue.title }}</h3>
      <p>{{ clue.text }}</p>
    </article>
  </section>
</template>
