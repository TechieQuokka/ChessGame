import React from 'react';
import ChessGame from './components/ChessGame';
import './App.css';

function App() {
  return (
    <div className="App">
      <ChessGame gameMode="local" />
    </div>
  );
}

export default App;
