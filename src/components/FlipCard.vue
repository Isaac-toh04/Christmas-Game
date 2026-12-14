<script setup lang="ts">
import { ref } from 'vue'

// A card that starts face down. Tapping it flips it over to show what's inside.
const flipped = ref(false)
</script>

<template>
  <div :class="['flip-card', { flipped }]">
    <button type="button" class="face front" aria-label="Reveal" @click="flipped = true">?</button>
    <div class="face back"><slot /></div>
  </div>
</template>

<style scoped>
.flip-card {
  display: grid;
  perspective: 1000px;
}

/* Both faces share one grid cell, so the card is as tall as its content. */
.face {
  grid-area: 1 / 1;
  backface-visibility: hidden;
  transition: transform 0.6s ease;
}

.front {
  display: grid;
  place-items: center;
  min-height: 200px;
  border-radius: 10px;
  font-size: 4rem;
  font-weight: 700;
}

.back {
  transform: rotateY(180deg);
}

.flipped .front {
  transform: rotateY(-180deg);
}

.flipped .back {
  transform: rotateY(0deg);
}

/* Only the face showing can be tapped. */
.flip-card:not(.flipped) .back,
.flipped .front {
  pointer-events: none;
}
</style>
