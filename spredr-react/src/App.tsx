import { useState } from 'react'
import { CHARACTERS, buildRound, isCorrect, type Character, type Round } from './game'

interface AppProps {
  pool?: Character[]
  rand?: () => number
}

const buttonStyle = {
  margin: '0.25rem',
  padding: '0.5rem 1rem',
  cursor: 'pointer',
  border: '1px solid #ccc',
  borderRadius: '4px',
  backgroundColor: '#f0f0f0',
}

export default function App({ pool = CHARACTERS, rand = Math.random }: AppProps) {
  const [round, setRound] = useState<Round>(() => buildRound(pool, rand))
  const [score, setScore] = useState(0)
  const [over, setOver] = useState(false)
  const [message, setMessage] = useState('')

  function guess(id: number) {
    if (over) return
    if (isCorrect(round, id)) {
      setScore((s) => s + 1)
      setMessage('Correct!')
      setRound(buildRound(pool, rand))
    } else {
      setOver(true)
      setMessage(`Wrong! It was ${round.answer.name}.`)
    }
  }

  function restart() {
    setScore(0)
    setOver(false)
    setMessage('')
    setRound(buildRound(pool, rand))
  }

  return (
    <main style={{ padding: '1rem', fontFamily: 'Arial, sans-serif', maxWidth: '600px', margin: 'auto' }}>
      <h1>Rick and Morty Guessing Game</h1>

      <section data-testid="round" data-answer-id={round.answer.id} style={{ textAlign: 'center' }}>
        <div aria-hidden="true" style={{ fontSize: '96px', lineHeight: 1.2 }}>
          {round.answer.emoji}
        </div>
        <p>Hint: {round.answer.species}</p>
        <p>Who is this character?</p>
        <div>
          {round.options.map((option) => (
            <button key={option.id} style={buttonStyle} onClick={() => guess(option.id)} disabled={over}>
              {option.name}
            </button>
          ))}
        </div>
      </section>

      <p role="status">{message}</p>
      <p>Score: {score}</p>

      {over && (
        <div>
          <p>Game over! Final score: {score}</p>
          <button style={buttonStyle} onClick={restart}>
            Play again
          </button>
        </div>
      )}
    </main>
  )
}
