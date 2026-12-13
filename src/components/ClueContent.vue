<script setup lang="ts">
import { ref } from 'vue'
import type { Clue } from '@/data/game'
import PhoneChat from '@/components/PhoneChat.vue'

// Shows a clue's body: plain text, or a button that opens the chat on a full-screen phone.
defineProps<{ clue: Clue }>()

const phoneDialog = ref<HTMLDialogElement>()
</script>

<template>
  <template v-if="'phone' in clue">
    <button type="button" @click="phoneDialog!.showModal()">Open phone</button>
    <dialog ref="phoneDialog" class="phone-dialog">
      <PhoneChat :contact="clue.phone.contact" :messages="clue.phone.messages" @close="phoneDialog!.close()" />
    </dialog>
  </template>
  <p v-else>{{ clue.text }}</p>
</template>

<style scoped>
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
