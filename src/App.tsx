import { useState } from 'react';
import SpinningWheel from './components/SpinningWheel';
import SlotMachine from './components/SlotMachine';
import NameInput from './components/NameInput';
import './App.css';

type SpinMode = 'wheel' | 'slots';

function App() {
  const [names, setNames] = useState<string[]>([
    'Zaid',
    'Houmam',
    'Moad',
    'Derri',
    'Lemlih',
    'Mehdi'
  ]);
  const [winner, setWinner] = useState<string>('');
  const [spinMode, setSpinMode] = useState<SpinMode>('wheel');
  const [showConfetti, setShowConfetti] = useState(false);
  const [cheatActive, setCheatActive] = useState(false);

  const handleSecretClick = () => {
    setCheatActive(prev => !prev);
  };

  const handleSpinComplete = (winnerName: string) => {
    setWinner(winnerName);
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 5000);
  };

  const resetWinner = () => {
    setWinner('');
    setShowConfetti(false);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">
          <span onClick={handleSecretClick} className={`secret-emoji ${cheatActive ? 'active' : ''}`}>🎯</span> Lucky Spinner <span onClick={handleSecretClick} className={`secret-emoji ${cheatActive ? 'active' : ''}`}>🎯</span>
        </h1>
        <p className="app-subtitle">Add names and spin to pick a winner!</p>
      </header>

      <div className="mode-selector">
        <button
          className={`mode-button ${spinMode === 'wheel' ? 'active' : ''}`}
          onClick={() => {
            setSpinMode('wheel');
            resetWinner();
          }}
        >
          🎡 Spinning Wheel
        </button>
        <button
          className={`mode-button ${spinMode === 'slots' ? 'active' : ''}`}
          onClick={() => {
            setSpinMode('slots');
            resetWinner();
          }}
        >
          🎰 Slot Machine
        </button>
      </div>

      <div className="main-content">
        <div className="spin-section">
          {spinMode === 'wheel' ? (
            <SpinningWheel 
              names={names} 
              onSpinComplete={handleSpinComplete}
              cheatMode={cheatActive}
            />
          ) : (
            <SlotMachine 
              names={names} 
              onSpinComplete={handleSpinComplete}
              cheatMode={cheatActive}
            />
          )}

          {winner && (
            <div className={`winner-announcement ${showConfetti ? 'show' : ''}`}>
              <h2>🎉 Winner 🎉</h2>
              <div className="winner-name">{winner}</div>
              <button onClick={resetWinner} className="reset-button">
                Close
              </button>
            </div>
          )}
        </div>

        <div className="input-section">
          <NameInput names={names} onNamesChange={setNames} />
        </div>
      </div>

      {showConfetti && <Confetti />}
    </div>
  );
}

const Confetti = () => {
  const confettiPieces = Array.from({ length: 50 }, (_, i) => i);
  
  return (
    <div className="confetti-container">
      {confettiPieces.map((i) => (
        <div
          key={i}
          className="confetti"
          style={{
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 3}s`,
            backgroundColor: `hsl(${Math.random() * 360}, 70%, 60%)`,
          }}
        />
      ))}
    </div>
  );
};

export default App;
