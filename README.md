# Who Murdered Santa

Companion website for a real-life Christmas murder-mystery game. Teams play in person. The site hands out clues and tracks each team's money. Auctions, trades and payments happen in person, and each device records only its own side.

## Run it

```sh
npm install        # never with sudo
npm run dev        # local dev server
npm run build      # type check + production build
```

Hosted on Vercel and deployed automatically from `main`. `vercel.json` sends every path to `index.html`, which the router's history mode needs.

## Stack

Vue 3, Vite, TypeScript, Vue Router and Pinia. There's no backend. All game content is hardcoded, and each device keeps its own state in `localStorage`.

## Structure

```
src/
  data/game.ts        All game content and rules: clues, broker info, events, prices,
                      round passwords, round colours. Edit this to change the game.
  stores/game.ts      Pinia store: money, unlocked rounds, won/bought/sold clues,
                      event results. Saved to localStorage under "game-state-v2".
  router/index.ts     Routes: / (start), /rounds (round select), /round/:round.
                      Locked rounds and an unstarted game redirect away.
  views/
    HomeView.vue        "Start game"
    RoundSelectView.vue Round list, password unlock, host "Reset game"
    RoundView.vue       One round: Bid, Event, Omniscient Broker and Trade cards
  components/
    ClueContent.vue     Shows any clue type (text, interviews, phone, search history)
    PhoneApp.vue        Phone chat list > PhoneChat.vue (single chat)
    SearchHistory.vue   Browser history screen for search-history clues
    FlipCard.vue        Face-down card that flips to reveal a new clue
    ClueLog.vue         "My clues" list in the bottom bar
    PriceSlider.vue     Price picker used by Bid and Trade
    SnowFall.vue, NightBackdrop.vue   Background decoration
  assets/basic.css    Global dark theme and CSS variables
```

## How a round works

1. **Round select**: the host gives out a password to unlock each round.
2. **Bid**: teams win clues in a live auction and record the clue and price.
3. **Event**: a money change. R1 is the richest team bonus, R2 a timed puzzle, R3 a penalty. In R1 the Event card comes after Trade (`EVENT_LAST_ROUND`).
4. **Omniscient Broker**: buy extra info.
5. **Trade**: buy or sell clues with other teams.

Cards unlock one at a time, in order. The order and unlock rules live in `RoundView.vue` and the store.

## Notes for debugging

- **Clue types** are a union in `data/game.ts` (`TextClue`, `PhoneClue`, `SearchClue`, `InterviewClue`), told apart with `'text' in clue`, `'chats' in clue` and so on.
- **Theme colours** come from CSS variables. `RoundView` sets `--primary` for each round, and `basic.css` derives `--accent` and `--surface` from it.
- **Resetting a device** uses "Reset game" on the round select page, or clear the `game-state-v2` localStorage key. If you change the saved state's shape, bump the key.
- **Type checking**: `npx vue-tsc --build`.
