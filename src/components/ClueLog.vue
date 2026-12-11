<script setup lang="ts">
import { computed } from 'vue'
import { brokerInfo, clues, roundNumbers } from '@/data/game'
import { useGameStore } from '@/stores/game'

const game = useGameStore()

interface LogEntry {
  source: string
  title: string
  text: string
}

// Everything the team has obtained, grouped by round: their own clue, bought broker info, traded clue.
const rounds = computed(() =>
  roundNumbers.map((round) => {
    const team = game.team
    if (!team) throw new Error('No team chosen')
    const entries: LogEntry[] = []
    const ownClue = clues[team][round]
    if (game.isRevealed(ownClue.id)) {
      entries.push({ source: 'Investigate', title: ownClue.title, text: ownClue.text })
    }
    if (game.brokerChoices[round] === 'buy-info') {
      entries.push({ source: 'Omniscient Broker', title: 'Broker info', text: brokerInfo[round as 1 | 2] })
    }
    const tradedWith = game.trades[round]
    if (tradedWith) {
      const traded = clues[tradedWith][round]
      entries.push({ source: `Trade with ${tradedWith}`, title: traded.title, text: traded.text })
    }
    return { round, entries }
  }),
)
</script>

<template>
  <div class="clue-log">
    <section v-for="{ round, entries } in rounds" :key="round">
      <h3>Round {{ round }}</h3>
      <p v-if="entries.length === 0" class="empty">No clues yet.</p>
      <article v-for="entry in entries" :key="entry.source">
        <small>{{ entry.source }}</small>
        <h4>{{ entry.title }}</h4>
        <p>{{ entry.text }}</p>
      </article>
    </section>
  </div>
</template>

<style scoped>
.clue-log section {
  margin: 0 0 1rem;
  padding: 0;
}

.clue-log h3 {
  margin: 0 0 0.5rem;
}

.clue-log article {
  margin-bottom: 0.5rem;
  padding: 0.75rem;
}

.clue-log h4,
.clue-log p {
  margin: 0.25rem 0 0;
}

.clue-log small {
  color: #2f6f4f;
  font-weight: 600;
}

.empty {
  color: #777;
}
</style>
