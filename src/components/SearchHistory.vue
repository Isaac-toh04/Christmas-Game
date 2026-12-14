<script setup lang="ts">
// A full-screen dark phone browser showing its search history, used to display a digital clue.
defineProps<{ searches: string[] }>()

defineEmits<{ close: [] }>()
</script>

<template>
  <div class="browser">
    <div class="status-bar">
      <span>23:59</span>
      <span>▂▄▆ ▮</span>
    </div>
    <header class="browser-header">
      <button type="button" class="back" aria-label="Close" @click="$emit('close')">‹</button>
      <strong>History</strong>
    </header>
    <ul class="history">
      <li v-for="(search, i) in searches" :key="i">
        <span class="icon">🔍</span>
        <span>{{ search }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.browser {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #202124;
  color: #e8eaed;
  font-family: system-ui, sans-serif;
}

.status-bar {
  display: flex;
  justify-content: space-between;
  padding: 6px 16px;
  font-size: 0.8rem;
  background: #35363a;
}

.browser-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  background: #35363a;
  font-size: 1.1rem;
}

.browser-header .back {
  flex: none;
  min-height: 0;
  padding: 0 6px;
  border: none;
  background: none;
  color: #e8eaed;
  font-size: 2rem;
  line-height: 1;
}

.history {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  margin: 0;
  padding: 0;
  list-style: none;
}

.history li {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  border-bottom: 1px solid #3c4043;
  text-align: left;
}

.icon {
  filter: grayscale(1);
  opacity: 0.7;
}
</style>
