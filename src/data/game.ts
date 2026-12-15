// All game content lives here. Edit this file to change rounds and clues.

export type RoundNumber = 1 | 2 | 3

// Every round has one clue of each type.
export type ClueType = 'forensic' | 'social' | 'digital'

export const clueTypes: ClueType[] = ['forensic', 'social', 'digital']

export const clueTypeNames: Record<ClueType, string> = {
  forensic: 'Forensic',
  social: 'Social',
  digital: 'Digital',
}

// One message in a phone chat. Deleted messages show as "This message was deleted".
export interface ChatMessage {
  from: 'me' | 'them'
  text: string
  time?: string
  deleted?: boolean
  // Shows "Not delivered" under the message.
  undelivered?: boolean
}

// Forensic and social clues are plain text. Digital clues are plain text, a phone chat,
// or a phone browser's search history.
export type TextClue = { title: string; text: string }
export interface Chat {
  contact: string
  messages: ChatMessage[]
}
export type PhoneClue = { title: string; chats: Chat[] }
export type SearchClue = { title: string; searches: string[] }
// Interviews: each person's name as a header with their words in italics. An optional note follows in plain text.
export type InterviewClue = { title: string; interviews: { name: string; quote: string }[]; note?: string }
export type Clue = TextClue | PhoneClue | SearchClue | InterviewClue

// The three clues of one round.
export interface RoundClues {
  forensic: TextClue
  social: TextClue | InterviewClue
  digital: Clue
}

export const roundNumbers: RoundNumber[] = [1, 2, 3]

// Each round has its own theme colour so it's obvious which round a team is on.
export const roundColors: Record<RoundNumber, string> = {
  1: '#2f6f4f', // green
  2: '#2a5d8f', // blue
  3: '#7a3b69', // plum
}

export const roundPasswords: Record<RoundNumber, string> = {
  1: 'santaisdead',
  2: 'whitechristmas',
  3: '12345',
}

// Only the host knows this. It wipes the game on a device so it can be played again.
export const RESET_PASSWORD = '123'

// The clues for each round. Teams win them in the live auction, or buy them in Trade.
export const clues: Record<RoundNumber, RoundClues> = {
  1: {
    forensic: { title: 'Round 1 Forensic', text: 'A bunch of bags, lipstick and a lighter' },
    social: { title: 'Round 1 Social', text: "Guest list and favourite activity\n\nChief investigator (smoking)\nClara (bob)\nViolet (gardening)\nPistis (sports)\nEphora (shopping)\nJude (smoking)\nBob (smoking)\nNPC1\nNPC2\nJunjie (dying)\nSanta" },
    digital: { title: 'Round 1 Digital', text: "The culprit installed some virus on the cameras, leaving only a short piece of footage. In the footage, an unidentified guest, smoking a cigarette, was seen walking beside santa. Clara notices Bob heading her way and nervously brushes her hair and adjusts her clothes." },
  },
  2: {
    forensic: { title: 'Round 2 Forensic', text: "A strange chemical was found lingering on santa’s bedsheets. It holds properties of a light sweet scent and when in contact with fabric, it stains it purple." },
    social: {
      title: 'Round 2 Social',
      interviews: [
        { name: 'Clara', quote: "No! I had nothing to do with it! Being half drunk, I could barely even remember much. The only thing I remember , I was talking to the chief investigator, when I heard a loud scream, I think it was just a rowdy bunch though… Oh and, could you please clear my name to bob? I don’t want him thinking I’m a murderer..not him…anyone but him…" },
        { name: 'Bob', quote: "Hmmm, I don’t recall anything suspicious on the day of the murder. Oh, but, I do remember smelling a light, sweet scent coming from Clara. It’s not bad per say but just…weird. Oh, please don’t tell her I said this.\nOh one more thing, the chief investigator had some small purple stain on his coat." },
        { name: 'Junjie', quote: "To be…or not to be…" },
      ],
    },
    digital: {
      title: 'Round 2 Digital',
      // Santa's phone: 'me' is Santa.
      chats: [
        {
          contact: 'Clara',
          messages: [
            { from: 'me', text: 'Will you be attending the ball tonight?' },
            { from: 'them', text: 'Is Bob coming?' },
            { from: 'me', text: 'Of course. Is he all you ever think about? 😂' },
            { from: 'them', text: '🙄' },
            { from: 'them', text: 'Also, could we talk privately tonight? There’s something I need to tell you.' },
            { from: 'me', text: 'Of course. Is everything alright?' },
            { from: 'them', text: 'I’d rather not talk about it over text.' },
          ],
        },
        {
          contact: 'Chief Investigator',
          messages: [
            { from: 'them', text: 'Evening, Santa. Are the preparations going well?' },
            { from: 'me', text: 'Almost done! Looking forward to seeing everyone.' },
            { from: 'them', text: 'I’ll be bringing a little gift. You don’t have any allergies, do you?' },
            { from: 'me', text: 'Nope, none that I’m aware of.' },
            { from: 'them', text: 'You don’t? Are you sure?' },
            { from: 'me', text: 'Pretty sure 😂 Why?' },
            { from: 'them', text: 'Haha, nothing. Just making sure. See you tonight!' },
          ],
        },
      ],
    },
  },
  3: {
    forensic: { title: 'Round 3 Forensic', text: "The objects examined are… a jacket from the investigation unit? Upon examining prints, you find one person’s handprints, rather large, all around the room. Just as you were about to examine the prints, a mysterious figure appears behind you and tries to stab you. You manage to get away, but barely;" },
    social: {
      title: 'Round 3 Social',
      interviews: [{ name: 'Bystander', quote: "There's often a strange tall person going in and out of the building. They seem to always be smoking too" }],
      note: "Junjie was also identified and was observed to be walking past the building often. However, he never enters it.",
    },
    digital: {
      title: 'Round 3 Digital',
      searches: ["How to kill some1", "How to get away with murder", "How to make poison gas", "How to make explosives"],
    },
  },
}

// Highest bid allowed in the live auction. $0 covers free and auto-assigned clues.
export const MAX_BID = 30

// Price range for buying or selling a clue between teams.
export const MIN_TRADE_PRICE = 25
export const MAX_TRADE_PRICE = 50

// One event per round. Either the host announces an outcome and the team applies it,
// or the team answers a timed puzzle and only the correct answer earns the reward.
export type GameEvent =
  | { kind: 'outcomes'; title: string; outcomes: { label: string; amount: number }[] }
  | { kind: 'puzzle'; title: string; options: string[]; answer: string; reward: number; seconds: number }
  | { kind: 'charge'; title: string; amount: number }

export const events: Record<RoundNumber, GameEvent> = {
  1: {
    kind: 'outcomes',
    title: 'The rich get richer',
    outcomes: [
      { label: 'Richest team', amount: 30 },
      { label: 'All tied', amount: 10 },
    ],
  },
  2: {
    kind: 'puzzle',
    title: 'The broker is bored',
    options: ['Box 1', 'Box 2', 'Box 3', 'Box 4'],
    answer: 'Box 1',
    reward: 30,
    seconds: 3 * 60,
  },
  3: {
    kind: 'charge',
    title: 'Final event phase',
    amount: 15,
  },
}

// What the Omniscient Broker charges for its info each round.
export const brokerInfoPrice: Record<RoundNumber, number> = {
  1: 35,
  2: 40,
  3: 45,
}

// Round 1 only: the Event card comes last, after Trade. The host announces the event
// earlier, but its effect only applies at the end of the round.
export const EVENT_LAST_ROUND: RoundNumber = 1

// Round 2 only: one team wins this from the broker in a live auction. Their next bid is free and won.
export const GUARANTEED_BID_ROUND: RoundNumber = 2

// Extra info a team can buy from the Omniscient Broker. Same for every team, different each round.
export const brokerInfo: Record<RoundNumber, string> = {
  1: "Chief investigator was the first one to arrive at the ballroom, shortly after, Clara rushed in, looking rather…nervous?",
  2: "Upon arrival, purple stains were seen on the chief investigator’s coat. Towards the end of the party, the same stains were seen on Clara's dress and bob’s tie.",
  3: "Clara was visibly saddened by Santa's death. Santa was her adoptive father.\n\nAt the funeral, everyone except for the chief investigator and jun jie attended. A few days later, when the chief investigator questioned Jun jie, he claimed he was not close enough to santa to attend his funeral.",
}

// URL params arrive as strings, so check them before using them as keys.
export function toRoundNumber(value: string): RoundNumber {
  const round = roundNumbers.find((r) => String(r) === value)
  if (!round) throw new Error(`Round "${value}" does not exist`)
  return round
}

// What can be bought in Trade: one of the round's clues, or the Omniscient Broker's info from a round.
export type TradeItem = { kind: 'clue'; round: RoundNumber; clueType: ClueType } | { kind: 'broker'; round: RoundNumber }

// Unique per item, for telling items apart.
export function itemId(item: TradeItem): string {
  if (item.kind === 'clue') return `r${item.round}-${item.clueType}`
  return `broker-r${item.round}`
}

// The item's full content, shown once obtained.
export function describeItem(item: TradeItem): Clue {
  if (item.kind === 'clue') return clues[item.round][item.clueType]
  return { title: `Round ${item.round} broker info`, text: brokerInfo[item.round] }
}

// The item's name in pick lists, before it is obtained.
export function itemName(item: TradeItem): string {
  if (item.kind === 'clue') return clueTypeNames[item.clueType]
  return `Round ${item.round}`
}
