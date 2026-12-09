<script setup lang="ts">
import { computed } from 'vue'
import { roundNumbers, toTeam } from '@/data/game'

const props = defineProps<{ team: string }>()
const team = computed(() => toTeam(props.team))
</script>

<template>
  <RouterLink to="/">Change team</RouterLink>
  <h1>Team {{ team }}</h1>
  <h2>Choose a round</h2>
  <ul>
    <li v-for="round in roundNumbers" :key="round">
      <RouterLink :to="`/team/${team}/round/${round}`">Round {{ round }}</RouterLink>
    </li>
  </ul>
</template>
