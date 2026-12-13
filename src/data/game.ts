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
  time: string
  deleted?: boolean
  // Shows "Not delivered" under the message.
  undelivered?: boolean
}

// Forensic and social clues are plain text. Digital clues are always a phone showing one chat.
export type TextClue = { title: string; text: string }
export type PhoneClue = { title: string; phone: { contact: string; messages: ChatMessage[] } }
export type Clue = TextClue | PhoneClue

// The three clues of one round. The types make sure every digital clue is a phone chat.
export interface RoundClues {
  forensic: TextClue
  social: TextClue
  digital: PhoneClue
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
    forensic: { title: 'Round 1 forensic clue title', text: 'Round 1 forensic clue text' },
    social: { title: 'Round 1 social clue title', text: 'Round 1 social clue text' },
    digital: {
      title: 'Round 1 digital clue title',
      phone: {
        contact: 'Junjie',
        messages: [
          { from: 'them', text: 'Round 1 sample message 1', time: '22:00' },
          { from: 'me', text: 'Round 1 sample message 2', time: '22:07' },
          { from: 'them', text: 'Round 1 sample message 3', time: '22:14' },
          { from: 'me', text: 'Round 1 sample message 4', time: '22:21' },
          { from: 'them', text: 'Round 1 sample message 5', time: '22:28' },
          { from: 'me', text: 'Round 1 sample message 6', time: '22:35' },
          { from: 'them', text: 'Round 1 sample message 7', time: '22:42' },
          { from: 'me', text: 'Round 1 sample message 8', time: '22:49' },
          { from: 'them', text: 'Round 1 sample message 9', time: '22:56' },
          { from: 'them', text: '', time: '23:00', deleted: true },
          { from: 'me', text: 'Round 1 sample message 10', time: '23:03' },
          { from: 'them', text: 'Round 1 sample message 11', time: '23:10' },
          { from: 'me', text: 'Round 1 sample message 12', time: '23:17' },
          { from: 'them', text: 'Round 1 sample message 13', time: '23:24' },
          { from: 'me', text: 'Round 1 sample message 14', time: '23:31' },
        ],
      },
    },
  },
  2: {
    forensic: { title: 'Round 2 forensic clue title', text: 'Round 2 forensic clue text' },
    social: { title: 'Round 2 social clue title', text: 'Round 2 social clue text' },
    digital: {
      title: 'Round 2 digital clue title',
      phone: {
        contact: 'Contact name',
        messages: [
          { from: 'them', text: 'Round 2 sample message 1', time: '07:00' },
          { from: 'me', text: 'Round 2 sample message 2', time: '07:07' },
          { from: 'them', text: 'Round 2 sample message 3', time: '07:14' },
          { from: 'me', text: 'Round 2 sample message 4', time: '07:21' },
          { from: 'them', text: 'Round 2 sample message 5', time: '07:28' },
          { from: 'me', text: 'Round 2 sample message 6', time: '07:35' },
          { from: 'them', text: 'Round 2 sample message 7', time: '07:42' },
          { from: 'me', text: 'Round 2 sample message 8', time: '07:49' },
          { from: 'them', text: 'Round 2 sample message 9', time: '07:56' },
          { from: 'them', text: '', time: '08:00', deleted: true },
          { from: 'me', text: 'Round 2 sample message 10', time: '08:03' },
          { from: 'them', text: 'Round 2 sample message 11', time: '08:10' },
          { from: 'me', text: 'Round 2 sample message 12', time: '08:17' },
          { from: 'them', text: 'Round 2 sample message 13', time: '08:24' },
          { from: 'me', text: 'Round 2 sample message 14', time: '08:31' },
        ],
      },
    },
  },
  3: {
    forensic: { title: 'Round 3 forensic clue title', text: 'Round 3 forensic clue text' },
    social: { title: 'Round 3 social clue title', text: 'Round 3 social clue text' },
    digital: {
      title: 'Round 3 digital clue title',
      phone: {
        contact: 'Contact name',
        messages: [
          { from: 'them', text: 'Round 3 sample message 1', time: '15:00' },
          { from: 'me', text: 'Round 3 sample message 2', time: '15:07' },
          { from: 'them', text: 'Round 3 sample message 3', time: '15:14' },
          { from: 'me', text: 'Round 3 sample message 4', time: '15:21' },
          { from: 'them', text: 'Round 3 sample message 5', time: '15:28' },
          { from: 'me', text: 'Round 3 sample message 6', time: '15:35' },
          { from: 'them', text: 'Round 3 sample message 7', time: '15:42' },
          { from: 'me', text: 'Round 3 sample message 8', time: '15:49' },
          { from: 'them', text: 'Round 3 sample message 9', time: '15:56' },
          { from: 'them', text: '', time: '16:00', deleted: true },
          { from: 'me', text: 'Round 3 sample message 10', time: '16:03' },
          { from: 'them', text: 'Round 3 sample message 11', time: '16:10' },
          { from: 'me', text: 'Round 3 sample message 12', time: '16:17' },
          { from: 'them', text: 'Round 3 sample message 13', time: '16:24' },
          { from: 'me', text: 'Round 3 sample message 14', time: '16:31' },
        ],
      },
    },
  },
}

// Highest bid allowed in the live auction. $0 covers free and auto-assigned clues.
export const MAX_BID = 30

// Price range for buying or selling a clue between teams.
export const MIN_TRADE_PRICE = 30
export const MAX_TRADE_PRICE = 60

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
    seconds: 4 * 60,
  },
  3: {
    kind: 'charge',
    title: 'Final event phase',
    amount: 25,
  },
}

// What the Omniscient Broker charges for its info each round.
export const brokerInfoPrice: Record<RoundNumber, number> = {
  1: 50,
  2: 55,
  3: 50,
}

// Round 2 only: one team wins this from the broker in a live auction. Their next bid is free and won.
export const GUARANTEED_BID_ROUND: RoundNumber = 2

// Extra info a team can buy from the Omniscient Broker. Same for every team, different each round.
export const brokerInfo: Record<RoundNumber, string> = {
  1: 'Round 1 broker info',
  2: 'Round 2 broker info',
  3: 'Round 3 broker info',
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
