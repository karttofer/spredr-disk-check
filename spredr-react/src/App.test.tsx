import { describe, expect, it, afterEach } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import App from './App'
import { CHARACTERS } from './game'

afterEach(cleanup)

function answerButton(): HTMLElement {
  const id = Number(screen.getByTestId('round').getAttribute('data-answer-id'))
  const name = CHARACTERS.find((c) => c.id === id)!.name
  return screen.getByRole('button', { name })
}

function wrongButton(): HTMLElement {
  const answer = answerButton()
  return screen.getAllByRole('button').find((b) => b !== answer && b.textContent !== 'Play again')!
}

describe('Rick and Morty guessing game', () => {
  it('shows a round with four options', () => {
    render(<App rand={() => 0.5} />)
    expect(screen.getByText('Who is this character?')).toBeTruthy()
    expect(screen.getAllByRole('button')).toHaveLength(4)
  })

  it('counts a correct guess and moves on', () => {
    render(<App rand={() => 0.5} />)
    fireEvent.click(answerButton())
    expect(screen.getByText('Score: 1')).toBeTruthy()
    expect(screen.getByRole('status').textContent).toBe('Correct!')
  })

  it('ends the game on a wrong guess and can restart', () => {
    render(<App rand={() => 0.5} />)
    fireEvent.click(wrongButton())
    expect(screen.getByText(/Game over! Final score: 0/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Play again' }))
    expect(screen.getByText('Score: 0')).toBeTruthy()
    expect(screen.queryByText(/Game over/)).toBeNull()
  })
})
