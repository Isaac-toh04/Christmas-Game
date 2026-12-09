<script setup lang="ts">
import { teams } from '@/data/game'
</script>

<template>
  <h1>Christmas Mystery</h1>
  <h2>Choose your team</h2>
  <ul>
    <li v-for="team in teams" :key="team">
      <RouterLink :to="`/team/${team}`">{{ team }}</RouterLink>
    </li>
  </ul>
</template>
