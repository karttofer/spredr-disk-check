import React, { useState, useEffect } from "react";

interface Character {
  id: number;
  name: string;
  image: string;
}

interface Episode {
  id: number;
  name: string;
  episode: string;
}

export default function App() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [currentCharacter, setCurrentCharacter] = useState<Character | null>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      // Fetch characters and episodes from Rick and Morty API
      const charRes = await fetch("https://rickandmortyapi.com/api/character");
      const charData = await charRes.json();
      const epRes = await fetch("https://rickandmortyapi.com/api/episode");
      const epData = await epRes.json();

      setCharacters(charData.results.map((c: any) => ({ id: c.id, name: c.name, image: c.image })));
      setEpisodes(epData.results.map((e: any) => ({ id: e.id, name: e.name, episode: e.episode })));
      setLoading(false);
      pickNewCharacter(charData.results);
    }
    fetchData();
  }, []);

  function pickNewCharacter(charList: any[] = characters) {
    const index = Math.floor(Math.random() * charList.length);
    setCurrentCharacter({
      id: charList[index].id,
      name: charList[index].name,
      image: charList[index].image,
    });
  }

  function handleGuess(name: string) {
    if (!currentCharacter) return;
    if (name.toLowerCase() === currentCharacter.name.toLowerCase()) {
      setScore(score + 1);
      pickNewCharacter();
    } else {
      setGameOver(true);
    }
  }

  function restartGame() {
    setScore(0);
    setGameOver(false);
    pickNewCharacter();
  }

  if (loading) {
    return <main><h1>Rick and Morty Game</h1><p>Loading data...</p></main>;
  }

  if (gameOver) {
    return (
      <main>
        <h1>Rick and Morty Game</h1>
        <p>Game Over! Your score: {score}</p>
        <button onClick={restartGame}>Restart</button>
      </main>
    );
  }

  return (
    <main style={{ padding: "1rem", fontFamily: "Arial, sans-serif", maxWidth: "600px", margin: "auto" }}>
      <h1>Rick and Morty Guessing Game</h1>
      {currentCharacter && (
        <div style={{ textAlign: "center" }}>
          <img src={currentCharacter.image} alt={currentCharacter.name} width={200} height={200} />
          <p>Guess the character's name:</p>
          <div style={{ marginBottom: "1rem" }}>
            {characters.slice(0, 4).map((char) => {
              // Show 4 options including the current character
              const options = [currentCharacter.name, characters[1].name, characters[2].name, characters[3].name];
              return options.map((option, idx) => {
                const key = `${char.id}-${idx}`;
                return (
                  <button
                    key={key}
                    style={{
                      margin: "0.25rem",
                      padding: "0.5rem 1rem",
                      cursor: "pointer",
                      border: "1px solid #ccc",
                      borderRadius: "4px",
                      backgroundColor: "#f0f0f0",
                    }}
                    onClick={() => handleGuess(option)}
                  >
                    {option}
                  </button>
                );
              });
            })}
          </div>
          <p>Score: {score}</p>
        </div>
      )}
    </main>
  );
}
