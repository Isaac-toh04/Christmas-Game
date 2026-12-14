<script setup lang="ts">
// Dollar amount picker: a big slider with − and + buttons for exact amounts on phones.
const props = defineProps<{ label: string; min: number; max: number }>()
const price = defineModel<number>({ required: true })

function step(by: number) {
  price.value = Math.min(props.max, Math.max(props.min, price.value + by))
}
</script>

<template>
  <div class="price-slider">
    <div class="price-label">{{ label }}: <strong>${{ price }}</strong></div>
    <div class="price-row">
      <button type="button" :disabled="price <= min" :aria-label="`${label} minus $1`" @click="step(-1)">−</button>
      <input v-model.number="price" type="range" :min="min" :max="max" step="1" :aria-label="label" />
      <button type="button" :disabled="price >= max" :aria-label="`${label} plus $1`" @click="step(1)">+</button>
    </div>
  </div>
</template>

<style scoped>
.price-label {
  margin-bottom: 0.5rem;
}

.price-label strong {
  font-size: 1.5rem;
}

.price-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.price-row button {
  flex: 0 0 56px;
  min-height: 56px;
  padding: 0;
  font-size: 1.75rem;
  line-height: 1;
}

/* Thick track and a large thumb so it is easy to grab with a finger. */
.price-row input[type='range'] {
  flex: 1;
  height: 44px;
  margin: 0;
  padding: 0;
  border: none;
  background: transparent;
  accent-color: var(--accent);
  touch-action: pan-y;
  appearance: none;
  -webkit-appearance: none;
}

.price-row input[type='range']::-webkit-slider-runnable-track {
  height: 10px;
  border-radius: 5px;
  background: var(--primary-track);
}

.price-row input[type='range']::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 32px;
  height: 32px;
  margin-top: -11px;
  border-radius: 50%;
  background: var(--accent);
  border: 3px solid var(--surface);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
}

.price-row input[type='range']::-moz-range-track {
  height: 10px;
  border-radius: 5px;
  background: var(--primary-track);
}

.price-row input[type='range']::-moz-range-thumb {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--accent);
  border: 3px solid var(--surface);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
}
</style>
