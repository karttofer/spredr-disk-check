export interface Character {
  id: number
  name: string
  species: string
  emoji: string
}

export const CHARACTERS: Character[] = [
  { id: 1, name: 'Rick Sanchez', species: 'Human, scientist', emoji: '🧪' },
  { id: 2, name: 'Morty Smith', species: 'Human, teenager', emoji: '😟' },
  { id: 3, name: 'Summer Smith', species: 'Human, teenager', emoji: '🎀' },
  { id: 4, name: 'Beth Smith', species: 'Human, surgeon', emoji: '🐴' },
  { id: 5, name: 'Jerry Smith', species: 'Human, salesman', emoji: '🛋️' },
  { id: 6, name: 'Mr. Meeseeks', species: 'Meeseeks', emoji: '🙋' },
  { id: 7, name: 'Birdperson', species: 'Bird-Person', emoji: '🦅' },
  { id: 8, name: 'Squanchy', species: 'Alien', emoji: '🎸' },
  { id: 9, name: 'Evil Morty', species: 'Human, mastermind', emoji: '😈' },
  { id: 10, name: 'Abradolf Lincler', species: 'Human, Hitler clone', emoji: '🕶️' },
]

export interface Round {
  answer: Character
  options: Character[]
}

/** Shuffles a copy of the list using the given random source (Fisher-Yates). */
function shuffle<T>(items: T[], rand: () => number): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/** Builds a round: one answer plus distinct decoys, shuffled together. */
export function buildRound(
  pool: Character[],
  rand: () => number = Math.random,
  optionCount = 4,
): Round {
  if (pool.length < optionCount) {
    throw new Error(`need at least ${optionCount} characters, got ${pool.length}`)
  }
  const [answer, ...decoys] = shuffle(pool, rand)
  const options = shuffle([answer, ...decoys.slice(0, optionCount - 1)], rand)
  return { answer, options }
}

export function isCorrect(round: Round, id: number): boolean {
  return round.answer.id === id
}
