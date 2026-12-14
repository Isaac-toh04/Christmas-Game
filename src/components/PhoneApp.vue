<script setup lang="ts">
import { ref } from 'vue'
import type { Chat } from '@/data/game'
import PhoneChat from '@/components/PhoneChat.vue'

// A full-screen dark message app: a list of chats, tap one to read it.
defineProps<{ chats: Chat[] }>()

defineEmits<{ close: [] }>()

const openChat = ref<Chat | null>(null)
</script>

<template>
  <PhoneChat v-if="openChat" :contact="openChat.contact" :messages="openChat.messages" @close="openChat = null" />
  <div v-else class="phone">
    <div class="status-bar">
      <span>23:59</span>
      <span>▂▄▆ ▮</span>
    </div>
    <header class="list-header">
      <button type="button" class="back" aria-label="Close" @click="$emit('close')">‹</button>
      <strong>Chats</strong>
    </header>
    <ul class="chat-list">
      <li v-for="chat in chats" :key="chat.contact">
        <button type="button" @click="openChat = chat">
          <span class="avatar">{{ chat.contact[0] }}</span>
          <span class="preview">
            <strong>{{ chat.contact }}</strong>
            <small>{{ chat.messages.at(-1)?.text }}</small>
          </span>
        </button>
      </li>
    </ul>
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

.list-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  background: #202c33;
  font-size: 1.2rem;
}

.list-header .back {
  flex: none;
  min-height: 0;
  padding: 0 6px;
  border: none;
  background: none;
  color: #e9edef;
  font-size: 2rem;
  line-height: 1;
}

.chat-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  margin: 0;
  padding: 0;
  list-style: none;
}

.chat-list button {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 0;
  padding: 12px 16px;
  border: none;
  border-bottom: 1px solid #222d34;
  border-radius: 0;
  background: none;
  color: inherit;
  text-align: left;
}

.avatar {
  display: grid;
  flex: none;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #6a7175;
  font-weight: 700;
  font-size: 1.2rem;
}

.preview {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.preview small {
  overflow: hidden;
  color: #8696a0;
  font-size: 0.85rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
