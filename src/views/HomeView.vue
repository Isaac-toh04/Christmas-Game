<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { teams, type Team } from '@/data/game'
import { useGameStore } from '@/stores/game'

const router = useRouter()
const game = useGameStore()

const dialog = ref<HTMLDialogElement>()
const selectedTeam = ref<Team>('Forensic')

function selectTeam(team: Team) {
  selectedTeam.value = team
  dialog.value!.showModal()
}

function confirmTeam() {
  game.chooseTeam(selectedTeam.value)
  dialog.value!.close()
  router.replace(`/team/${selectedTeam.value}`)
}
</script>

<template>
  <h1 class="site-title">Christmas Mystery</h1>
  <h2>Choose your team</h2>
  <ul class="team-list">
    <li v-for="team in teams" :key="team">
      <button type="button" @click="selectTeam(team)">{{ team }}</button>
    </li>
  </ul>

  <dialog ref="dialog">
    <h2>Join {{ selectedTeam }} team?</h2>
    <p>Confirm your team with the other players before continuing.</p>
    <p>You can't change your team after this.</p>
    <button type="button" @click="confirmTeam">Confirm</button>
    <button type="button" class="danger" @click="dialog!.close()">Cancel</button>
  </dialog>
</template>
