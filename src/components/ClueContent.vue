<script setup lang="ts">
import { ref } from 'vue'
import type { Clue } from '@/data/game'
import PhoneApp from '@/components/PhoneApp.vue'
import SearchHistory from '@/components/SearchHistory.vue'

// Shows a clue's body: plain text, interviews, or a button that opens a full-screen phone
// (a message app, or a browser's search history).
defineProps<{ clue: Clue }>()

const phoneDialog = ref<HTMLDialogElement>()
</script>

<template>
  <p v-if="'text' in clue" class="clue-text">{{ clue.text }}</p>
  <div v-else-if="'interviews' in clue">
    <section v-for="interview in clue.interviews" :key="interview.name" class="interview">
      <h4>{{ interview.name }}:</h4>
      <p class="clue-text"><em>{{ interview.quote }}</em></p>
    </section>
    <p v-if="clue.note" class="clue-text">{{ clue.note }}</p>
  </div>
  <template v-else>
    <button type="button" @click="phoneDialog!.showModal()">Open phone</button>
    <dialog ref="phoneDialog" class="phone-dialog">
      <PhoneApp v-if="'chats' in clue" :chats="clue.chats" @close="phoneDialog!.close()" />
      <SearchHistory v-else :searches="clue.searches" @close="phoneDialog!.close()" />
    </dialog>
  </template>
</template>

<style scoped>
/* Keeps the line breaks written in game.ts, e.g. for lists. */
.clue-text {
  white-space: pre-line;
}

/* One interview: the person's name as a header, their words in italics below. */
.interview {
  margin: 0 0 1rem;
  padding: 0;
  background: none;
}

.interview h4 {
  margin: 0 0 0.25rem;
}

.interview p {
  margin: 0;
}

/* Covers the whole screen, on top of the clue pop-up. */
.phone-dialog {
  width: 100vw;
  max-width: none;
  height: 100dvh;
  max-height: none;
  padding: 0;
  border-radius: 0;
  background: #0b141a;
}

.phone-dialog[open] {
  display: block;
}
</style>
