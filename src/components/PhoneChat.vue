<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import type { ChatMessage } from '@/data/game'

// A full-screen dark message app showing one chat, used to display a digital clue.
const props = defineProps<{
  contact: string
  messages: ChatMessage[]
}>()

defineEmits<{ close: [] }>()

// Messages the player types. They never deliver (for immersion) and are never saved.
const sent = ref<ChatMessage[]>([])
const draft = ref('')
const chat = ref<HTMLDivElement>()
const allMessages = computed(() => [...props.messages, ...sent.value])

async function send() {
  const text = draft.value.trim()
  if (!text) return
  const time = new Date().toTimeString().slice(0, 5)
  sent.value.push({ from: 'me', text, time, undelivered: true })
  draft.value = ''
  await nextTick()
  chat.value!.scrollTop = chat.value!.scrollHeight
}
</script>

<template>
  <div class="phone">
    <div class="status-bar">
      <span>{{ messages.at(-1)?.time }}</span>
      <span>▂▄▆ ▮</span>
    </div>
    <header class="chat-header">
      <button type="button" class="back" aria-label="Close" @click="$emit('close')">‹</button>
      <span class="avatar">{{ contact[0] }}</span>
      <strong>{{ contact }}</strong>
    </header>
    <div ref="chat" class="chat">
      <div v-for="(m, i) in allMessages" :key="i" :class="['bubble', m.from, { deleted: m.deleted }]">
        <span>{{ m.deleted ? 'This message was deleted' : m.text }}</span>
        <small>{{ m.time }}</small>
        <small v-if="m.undelivered" class="undelivered">Not delivered</small>
      </div>
    </div>
    <form class="composer" @submit.prevent="send">
      <input v-model="draft" type="text" placeholder="Message" />
      <button type="submit" aria-label="Send">➤</button>
    </form>
  </div>
</template>

<style scoped>
.phone {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #0b141a;
  color: #e9edef;
  font-family: system-ui, sans-serif;
}

.status-bar {
  display: flex;
  justify-content: space-between;
  padding: 6px 16px;
  font-size: 0.8rem;
  background: #202c33;
}

.chat-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  background: #202c33;
}

.chat-header .back {
  flex: none;
  min-height: 0;
  padding: 0 6px;
  border: none;
  background: none;
  color: #e9edef;
  font-size: 2rem;
  line-height: 1;
}

.avatar {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #6a7175;
  font-weight: 700;
}

.chat {
  flex: 1;
  min-height: 0; /* lets the chat scroll instead of stretching the phone */
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 10px;
  overflow-y: auto;
}

.bubble {
  max-width: 80%;
  padding: 6px 10px;
  border-radius: 10px;
  font-size: 0.95rem;
  line-height: 1.3;
  text-align: left;
}

.bubble small {
  display: block;
  text-align: right;
  font-size: 0.65rem;
  color: #8696a0;
}

.bubble.them {
  align-self: flex-start;
  background: #202c33;
}

.bubble.me {
  align-self: flex-end;
  background: #005c4b;
}

.bubble.deleted span {
  font-style: italic;
  color: #8696a0;
}

.composer {
  display: flex;
  flex-wrap: nowrap;
  gap: 8px;
  padding: 8px 10px calc(8px + env(safe-area-inset-bottom));
  background: #0b141a;
}

.composer input {
  flex: 1;
  min-width: 0;
  padding: 10px 14px;
  border: none;
  border-radius: 20px;
  background: #202c33;
  color: #e9edef;
  font-size: 1rem;
}

.composer button {
  flex: none;
  width: 44px;
  min-height: 44px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: #00a884;
  color: #0b141a;
  font-size: 1.1rem;
}
.bubble small.undelivered {
  color: #f15c6d;
}
</style>
