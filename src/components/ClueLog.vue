<script setup lang="ts">
import { computed, ref } from 'vue'
import { describeItem, roundNumbers, type Clue } from '@/data/game'
import ClueContent from '@/components/ClueContent.vue'
import { useGameStore } from '@/stores/game'

const game = useGameStore()

interface LogEntry {
  source: string
  clue: Clue
  isBroker: boolean
}

// Everything the team has obtained, grouped by round: won in the auction, bought from the broker or in Trade.
const rounds = computed(() =>
  roundNumbers.map((round) => {
    const entries: LogEntry[] = []
    for (const w of game.wonClues.filter((w) => w.round === round)) {
      const won = describeItem({ kind: 'clue', round, clueType: w.clueType })
      entries.push({ source: `Won in auction ($${w.price})`, clue: won, isBroker: false })
    }
    if (game.brokerInfoRounds.includes(round)) {
      const info = describeItem({ kind: 'broker', round })
      entries.push({ source: 'Omniscient Broker', clue: info, isBroker: true })
    }
    for (const p of game.purchases.filter((p) => p.round === round)) {
      const bought = describeItem(p.item)
      entries.push({
        source: `Bought in Trade ($${p.price})`,
        clue: bought,
        isBroker: p.item.kind === 'broker',
      })
    }
    for (const item of game.givenItems.filter((g) => g.round === round)) {
      entries.push({ source: 'Given by host', clue: describeItem(item), isBroker: item.kind === 'broker' })
    }
    return { round, entries }
  }),
)

// Only titles are listed; tapping one opens the full clue in a pop-up on top of My clues.
const clueDialog = ref<HTMLDialogElement>()
const openEntry = ref<LogEntry | null>(null)

function open(entry: LogEntry) {
  openEntry.value = entry
  clueDialog.value!.showModal()
}
</script>

<template>
  <div class="clue-log">
    <section v-for="{ round, entries } in rounds" :key="round">
      <h3>Round {{ round }}</h3>
      <p v-if="entries.length === 0" class="empty">No clues yet.</p>
      <button
        v-for="entry in entries"
        :key="entry.source + entry.clue.title"
        type="button"
        :class="['clue-title', { broker: entry.isBroker }]"
        @click="open(entry)"
      >
        {{ entry.clue.title }}
      </button>
    </section>

    <dialog ref="clueDialog">
      <template v-if="openEntry">
        <small>{{ openEntry.source }}</small>
        <h2>{{ openEntry.clue.title }}</h2>
        <ClueContent :clue="openEntry.clue" />
        <button type="button" @click="clueDialog!.close()">Close</button>
      </template>
    </dialog>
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

.clue-log small {
  color: var(--accent);
  font-weight: 600;
}

.clue-title {
  display: block;
  width: 100%;
  margin-bottom: 0.5rem;
  text-align: left;
}

/* Broker info stands out in yellow. Dark text, since white is unreadable on yellow. */
.clue-title.broker,
.clue-title.broker:hover:not(:disabled) {
  background: #f7dc6f;
  color: #222;
}

.empty {
  color: var(--muted);
}
</style>
