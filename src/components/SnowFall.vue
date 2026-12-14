<script setup lang="ts">
// Slow falling snow behind the whole app. Purely decorative: can't be tapped.
// Flakes stay out of the narrow strips at the far left and right edges, beside the cards.
const FLAKE_COUNT = 40

const flakes = Array.from({ length: FLAKE_COUNT }, () => ({
  left: `${10 + Math.random() * 80}%`,
  size: `${2 + Math.random() * 4}px`,
  opacity: 0.3 + Math.random() * 0.5,
  duration: `${10 + Math.random() * 10}s`,
  // Negative delay so the snow is already mid-fall when the page opens.
  delay: `${-Math.random() * 20}s`,
}))
</script>

<template>
  <div class="snow" aria-hidden="true">
    <span
      v-for="(flake, i) in flakes"
      :key="i"
      class="flake"
      :style="{
        left: flake.left,
        width: flake.size,
        height: flake.size,
        opacity: flake.opacity,
        animationDuration: flake.duration,
        animationDelay: flake.delay,
      }"
    />
  </div>
</template>

<style scoped>
.snow {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.flake {
  position: absolute;
  top: -10px;
  border-radius: 50%;
  background: white;
  animation: fall linear infinite;
}

@keyframes fall {
  0% {
    transform: translate(0, 0);
  }
  50% {
    transform: translate(20px, 55vh);
  }
  100% {
    transform: translate(-10px, 110vh);
  }
}

/* People who turn off animations on their phone get no snow. */
@media (prefers-reduced-motion: reduce) {
  .snow {
    display: none;
  }
}
</style>
