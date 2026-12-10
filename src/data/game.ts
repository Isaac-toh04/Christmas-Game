// All game content lives here. Edit this file to change teams, rounds, sections and clues.

export type Team = 'Forensic' | 'Social' | 'Digital'
export type RoundNumber = 1 | 2 | 3
export type Section = 'Investigate' | 'Omniscient Broker' | 'Trade Clues'

export interface Clue {
  id: string
  title: string
  text: string
}

export const teams: Team[] = ['Forensic', 'Social', 'Digital']
export const roundNumbers: RoundNumber[] = [1, 2, 3]
export const sections: Section[] = ['Investigate', 'Omniscient Broker', 'Trade Clues']

export const roundPasswords: Record<RoundNumber, string> = {
  1: 'santaisdead',
  2: 'whitechristmas',
  3: '12345',
}

type RoundClues = Record<Section, Clue[]>

export const clues: Record<Team, Record<RoundNumber, RoundClues>> = {
  Forensic: {
    1: {
      Investigate: [{ id: 'forensic-r1-inv-1', title: 'Placeholder clue', text: 'Replace me.' }],
      'Omniscient Broker': [],
      'Trade Clues': [],
    },
    2: { Investigate: [], 'Omniscient Broker': [], 'Trade Clues': [] },
    3: { Investigate: [], 'Omniscient Broker': [], 'Trade Clues': [] },
  },
  Social: {
    1: { Investigate: [], 'Omniscient Broker': [], 'Trade Clues': [] },
    2: { Investigate: [], 'Omniscient Broker': [], 'Trade Clues': [] },
    3: { Investigate: [], 'Omniscient Broker': [], 'Trade Clues': [] },
  },
  Digital: {
    1: { Investigate: [], 'Omniscient Broker': [], 'Trade Clues': [] },
    2: { Investigate: [], 'Omniscient Broker': [], 'Trade Clues': [] },
    3: { Investigate: [], 'Omniscient Broker': [], 'Trade Clues': [] },
  },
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
