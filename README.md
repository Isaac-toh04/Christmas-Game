# Christmas Mystery Game — Website

Companion site for a real-life mystery-solving game. It hands out clues and keeps track of the game state. The game itself happens in person; the site is the source of truth for "who has which clue" and "what phase are we in".

Items marked **(guess)** are assumptions to confirm before building.

## Game structure

- 3 rounds.
- Each round has 3 phases, in order:
  1. **Investigate** — teams search for / unlock clues.
  2. **Omniscient Trader** — teams deal with a special trader character who knows things. **(guess: a game-master role that sells or swaps clues for points/tokens)**
  3. **Trade Clues** — teams swap clues with one other team.
- **(guess)** A game master (GM) moves the game from phase to phase; it is not on a timer.
- **(guess)** At the end, teams submit a final answer (who/how/why) and the GM reveals the solution.

## Users

| Role | What they do | Access |
|---|---|---|
| Team | Sees its own clues, current round/phase, records trades | Team code / link **(guess)** |
| Game master | Sets up teams and clues, advances phases, approves trades, sees everything | GM password **(guess)** |

No accounts or sign-up. One shared event, one game at a time.

## Pages

1. **Join** — team enters its team code.
2. **Team dashboard** — current round + phase, the team's clue list, notifications when a new clue arrives.
3. **Trade** (shown during Trade Clues phase) — pick a clue to give, pick the other team; the other team (or GM) confirms. **(guess on who confirms)**
4. **GM console** — list of teams, all clues and who holds them, "next phase" button, release/assign clues, approve trades, Omniscient Trader actions.
5. **Final answer** (end of round 3) — team submits its solution. **(guess)**

## Data

- **Game**: current round (1–3), current phase.
- **Team**: id, name, code, points/tokens **(guess — only if the trader uses a currency)**.
- **Clue**: id, title, content (text and/or image), round it belongs to, how it is obtained (investigate / trader / starting clue).
- **Holding**: which team holds which clue, when, and how they got it (released, bought, traded).
- **Trade log**: round, from team, to team, clue(s), time.

## Clue release flow

1. Before the event, the GM loads all clues and teams.
2. **Investigate**: when a team finds a physical item / solves a puzzle, it enters an unlock code on its dashboard, or the GM assigns the clue. **(guess — which one?)**
3. **Omniscient Trader**: the GM gives a clue to a team from the console after the in-person deal.
4. **Trade Clues**: teams record the swap on the Trade page; the clue moves to the other team. **(guess: a traded clue is copied, not moved — both teams keep it?)**
5. Every change shows up on the team dashboards within a few seconds.

## Open questions

1. How do teams get clues in Investigate: unlock codes they type in, or the GM hands them out?
2. What exactly happens with the Omniscient Trader? Is there a currency?
3. In a trade, does the giving team lose the clue or keep a copy?
4. Is there scoring, a final answer, or a winner the site needs to track?
5. Roughly how many teams and clues?
6. Do teams use one phone each, or does each player log in?

## Tech (proposal, after the overview is agreed)

Kept small: one web app plus a hosted database so all phones see live updates. To be decided after the questions above.
