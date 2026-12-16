import { describe, expect, it } from 'vitest'
import { CHARACTERS, buildRound, isCorrect } from './game'

describe('buildRound', () => {
  it('returns 4 distinct options that include the answer', () => {
    for (let i = 0; i < 50; i++) {
      const round = buildRound(CHARACTERS)
      expect(round.options).toHaveLength(4)
      expect(new Set(round.options.map((o) => o.id)).size).toBe(4)
      expect(round.options.map((o) => o.id)).toContain(round.answer.id)
    }
  })

  it('throws when the pool is too small', () => {
    expect(() => buildRound(CHARACTERS.slice(0, 3))).toThrow()
  })
})

describe('isCorrect', () => {
  it('accepts only the answer id', () => {
    const round = buildRound(CHARACTERS, () => 0)
    expect(isCorrect(round, round.answer.id)).toBe(true)
    const wrong = CHARACTERS.find((c) => c.id !== round.answer.id)!
    expect(isCorrect(round, wrong.id)).toBe(false)
  })
})
