import { useState } from 'react';
import './SlotMachine.css';

interface SlotMachineProps {
  names: string[];
  onSpinComplete: (winner: string) => void;
  cheatMode?: boolean;
}

const SlotMachine = ({ names, onSpinComplete, cheatMode = false }: SlotMachineProps) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [displayedNames, setDisplayedNames] = useState(['?', '?', '?']);
  const [finalName, setFinalName] = useState('');

  const spin = () => {
    if (isSpinning || names.length === 0) return;

    setIsSpinning(true);
    setFinalName('');
    
    // Shuffle interval
    const shuffleInterval = setInterval(() => {
      setDisplayedNames([
        names[Math.floor(Math.random() * names.length)],
        names[Math.floor(Math.random() * names.length)],
        names[Math.floor(Math.random() * names.length)]
      ]);
    }, 100);

    // Stop after 3 seconds
    setTimeout(() => {
      clearInterval(shuffleInterval);
      let winner: string;
      
      if (cheatMode && names.length > 0) {
        // Always select Houmam if present, otherwise the first person in the list
        winner = names.includes('Houmam') ? 'Houmam' : names[0];
      } else {
        winner = names[Math.floor(Math.random() * names.length)];
      }
      
      setDisplayedNames([winner, winner, winner]);
      setFinalName(winner);
      setIsSpinning(false);
      setTimeout(() => onSpinComplete(winner), 500);
    }, 3000);
  };

  return (
    <div className="slot-machine-container">
      <div className="slot-display">
        {displayedNames.map((name, index) => (
          <div
            key={index}
            className={`slot ${isSpinning ? 'spinning' : ''} ${finalName ? 'winner' : ''}`}
          >
            {name}
          </div>
        ))}
      </div>
      <button
        onClick={spin}
        disabled={isSpinning || names.length === 0}
        className="spin-button"
      >
        {isSpinning ? 'SPINNING...' : 'SPIN!'}
      </button>
    </div>
  );
};

export default SlotMachine;
