import React from 'react';

// Simple Rick and Morty App
export default function App() {
  return (
    <div style={{ padding: '1rem' }}>
      <h1>Rick and Morty Simple UI</h1>
      <p>Welcome to the Rick and Morty game zone!</p>
      <button onClick={() => alert('Let\'s play a simple Tetris game! (not implemented yet)')}>Play Tetris</button>
    </div>
  );
}
