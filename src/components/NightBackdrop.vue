<script setup lang="ts">
// A faint winter night behind the whole app: a glowing moon, drifting clouds and a row of pine trees.
// Purely decorative: can't be tapped. Sits below the snow.
</script>

<template>
  <div class="backdrop" aria-hidden="true">
    <div class="moon" />
    <div class="cloud cloud-1" />
    <div class="cloud cloud-2" />
    <div class="cloud cloud-3" />
    <div class="ground" />
    <svg class="trees" viewBox="0 0 400 120">
      <path class="trunks" d="M3 101h8V120h-8ZM37 100h8V120h-8ZM63 103h8V120h-8ZM88 103h8V120h-8ZM107 103h8V120h-8ZM134 102h8V120h-8ZM157 99h8V120h-8ZM183 101h8V120h-8ZM206 99h8V120h-8ZM232 98h8V120h-8ZM254 101h8V120h-8ZM286 98h8V120h-8ZM327 98h8V120h-8ZM353 103h8V120h-8ZM378 103h8V120h-8ZM400 102h8V120h-8ZM421 102h8V120h-8Z" />
      <!-- Leaves are lifted a little so more of each trunk shows. -->
      <path class="leaves" transform="translate(0 -7)" d="M8 50L17 74H-2ZM8 68L21 92H-6ZM8 85L25 110H-10ZM41 45L52 71H31ZM41 64L56 90H27ZM41 82L60 109H23ZM67 66L75 85H60ZM67 80L78 98H57ZM67 93L81 112H54ZM92 64L99 84H84ZM92 78L102 98H81ZM92 92L105 112H78ZM111 67L119 86H104ZM111 80L121 99H101ZM111 94L124 112H98ZM138 57L147 79H129ZM138 73L150 95H126ZM138 88L154 111H122ZM161 43L171 70H150ZM161 62L176 89H146ZM161 82L180 108H142ZM187 55L196 78H178ZM187 71L199 94H174ZM187 88L203 110H171ZM210 43L221 70H200ZM210 62L225 89H195ZM210 82L229 108H191ZM236 34L248 64H224ZM236 56L253 86H220ZM236 77L258 107H215ZM258 56L267 78H250ZM258 72L271 94H246ZM258 88L274 110H243ZM290 33L302 63H279ZM290 55L307 85H274ZM290 76L312 107H269ZM331 34L343 64H319ZM331 56L347 86H314ZM331 77L352 107H309ZM357 67L364 86H350ZM357 80L367 99H347ZM357 94L370 112H344ZM382 68L389 86H375ZM382 81L392 99H372ZM382 94L395 112H369ZM404 62L412 82H396ZM404 76L415 97H393ZM404 91L418 111H390ZM425 61L433 82H416ZM425 76L436 96H413ZM425 90L439 111H410Z" />
    </svg>
  </div>
</template>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.moon {
  position: absolute;
  top: 6%;
  right: 10%;
  width: 70px;
  height: 70px;
  border-radius: 50%;
  background: #f3efe0;
  opacity: 0.4;
  box-shadow: 0 0 80px 30px rgba(243, 239, 224, 0.5);
}

/* The trees stand on a strip of ground as tall as the bottom bar, so the bar never hides them. */
.ground,
.trees {
  position: absolute;
  left: 0;
  width: 100%;
}

.ground {
  bottom: 0;
  height: 3.5rem;
  background: #2a1d12;
}

.trees {
  bottom: calc(3.5rem - 1px);
  height: auto;
}

.leaves {
  fill: color-mix(in srgb, var(--primary) 55%, #0f2418);
}

.trunks {
  fill: #5a3a1e;
}

/* Soft night clouds drifting slowly across the sky, sometimes passing over the moon. */
.cloud {
  position: absolute;
  height: 34px;
  border-radius: 50px;
  background: #3a3d42;
  opacity: 0.55;
  filter: blur(6px);
  animation: drift linear infinite;
}

/* Two puffs on top of each cloud. */
.cloud::before,
.cloud::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  background: inherit;
}

.cloud::before {
  top: -70%;
  left: 15%;
  width: 50%;
  height: 160%;
}

.cloud::after {
  top: -45%;
  left: 52%;
  width: 35%;
  height: 120%;
}

/* Negative delays so the clouds are already spread across the sky when the page opens. */
.cloud-1 {
  top: 9%;
  width: 160px;
  animation-duration: 70s;
  animation-delay: -20s;
}

.cloud-2 {
  top: 3%;
  width: 110px;
  opacity: 0.4;
  animation-duration: 95s;
  animation-delay: -60s;
}

.cloud-3 {
  top: 15%;
  width: 130px;
  opacity: 0.35;
  animation-duration: 80s;
  animation-delay: -5s;
}

@keyframes drift {
  from {
    transform: translateX(-200px);
  }
  to {
    transform: translateX(110vw);
  }
}

/* People who turn off animations on their phone get still clouds. */
@media (prefers-reduced-motion: reduce) {
  .cloud {
    animation: none;
  }
}
</style>
