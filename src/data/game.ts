// All game content lives here. Edit this file to change teams, rounds and clues.

export type Team = 'Forensic' | 'Social' | 'Digital'
export type RoundNumber = 1 | 2 | 3

export interface Clue {
  id: string
  title: string
  text: string
}

export const teams: Team[] = ['Forensic', 'Social', 'Digital']
export const roundNumbers: RoundNumber[] = [1, 2, 3]

export const roundPasswords: Record<RoundNumber, string> = {
  1: 'santaisdead',
  2: 'whitechristmas',
  3: '12345',
}

// Only the host knows this. It wipes the game on a device so it can be played again.
export const RESET_PASSWORD = '123'

// Each team has one clue per round. Investigate reveals it, Pass skips it.
export const clues: Record<Team, Record<RoundNumber, Clue>> = {
  Forensic: {
    1: { id: 'forensic-r1', title: 'Forensic Round 1 title', text: 'Forensic Round 1 text' },
    2: { id: 'forensic-r2', title: 'Forensic Round 2 title', text: 'Forensic Round 2 text' },
    3: { id: 'forensic-r3', title: 'Forensic Round 3 title', text: 'Forensic Round 3 text' },
  },
  Social: {
    1: { id: 'social-r1', title: 'Social Round 1 title', text: 'Social Round 1 text' },
    2: { id: 'social-r2', title: 'Social Round 2 title', text: 'Social Round 2 text' },
    3: { id: 'social-r3', title: 'Social Round 3 title', text: 'Social Round 3 text' },
  },
  Digital: {
    1: { id: 'digital-r1', title: 'Digital Round 1 title', text: 'Digital Round 1 text' },
    2: { id: 'digital-r2', title: 'Digital Round 2 title', text: 'Digital Round 2 text' },
    3: { id: 'digital-r3', title: 'Digital Round 3 title', text: 'Digital Round 3 text' },
  },
}

// Trading costs this many points, unless the Omniscient Broker made it free.
export const TRADE_COST = 1

export type BrokerChoice = 'buy-info' | 'free-trade' | 'skip-trade'

// What the Omniscient Broker offers each round. Teams pick exactly one. Round 3 has no broker.
export const brokerOptions: Record<RoundNumber, BrokerChoice[]> = {
  1: ['buy-info', 'free-trade'],
  2: ['buy-info', 'skip-trade'],
  3: [],
}

export const brokerLabels: Record<BrokerChoice, string> = {
  'buy-info': 'Buy info (-1 point)',
  'free-trade': 'Free trade this round (still only one trade)',
  'skip-trade': 'Skip trading this round (+1 point)',
}

// Extra info a team can buy from the Omniscient Broker. Same for every team, different each round.
export const brokerInfo: Record<1 | 2, string> = {
  1: 'Round 1 broker info',
  2: 'Round 2 broker info',
}

// URL params arrive as strings, so check them before using them as keys.
export function toTeam(value: string): Team {
  const team = teams.find((t) => t === value)
  if (!team) throw new Error(`Team "${value}" does not exist`)
  return team
}

export function toRoundNumber(value: string): RoundNumber {
  const round = roundNumbers.find((r) => String(r) === value)
  if (!round) throw new Error(`Round "${value}" does not exist`)
  return round
}
