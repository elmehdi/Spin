import { useState } from 'react';
import './NameInput.css';

interface NameInputProps {
  names: string[];
  onNamesChange: (names: string[]) => void;
}

const NameInput = ({ names, onNamesChange }: NameInputProps) => {
  const [inputValue, setInputValue] = useState('');
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [touchStartY, setTouchStartY] = useState<number | null>(null);
  const [touchCurrentIndex, setTouchCurrentIndex] = useState<number | null>(null);

  const addName = () => {
    const trimmedName = inputValue.trim();
    if (trimmedName && !names.includes(trimmedName)) {
      onNamesChange([...names, trimmedName]);
      setInputValue('');
    }
  };

  const removeName = (index: number) => {
    onNamesChange(names.filter((_, i) => i !== index));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      addName();
    }
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newNames = [...names];
    const draggedName = newNames[draggedIndex];
    newNames.splice(draggedIndex, 1);
    newNames.splice(index, 0, draggedName);
    
    setDraggedIndex(index);
    onNamesChange(newNames);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const handleTouchStart = (e: React.TouchEvent, index: number) => {
    setTouchStartY(e.touches[0].clientY);
    setDraggedIndex(index);
    setTouchCurrentIndex(index);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (draggedIndex === null || touchStartY === null) return;
    
    const touchY = e.touches[0].clientY;
    const element = document.elementFromPoint(e.touches[0].clientX, touchY);
    const nameTag = element?.closest('.name-tag');
    
    if (nameTag) {
      const newIndex = parseInt(nameTag.getAttribute('data-index') || '0');
      if (newIndex !== touchCurrentIndex && newIndex !== draggedIndex) {
        const newNames = [...names];
        const draggedName = newNames[draggedIndex];
        newNames.splice(draggedIndex, 1);
        newNames.splice(newIndex, 0, draggedName);
        
        setDraggedIndex(newIndex);
        setTouchCurrentIndex(newIndex);
        onNamesChange(newNames);
      }
    }
  };

  const handleTouchEnd = () => {
    setDraggedIndex(null);
    setTouchStartY(null);
    setTouchCurrentIndex(null);
  };

  return (
    <div className="name-input-container">
      <h2>Add Participants</h2>
      <div className="input-group">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Enter a name..."
          className="name-input"
        />
        <button onClick={addName} className="add-button">
          Add
        </button>
      </div>

      <div className="names-list">
        {names.length === 0 ? (
          <p className="empty-message">No participants yet. Add some names to get started!</p>
        ) : (
          names.map((name, index) => (
            <div
              key={index}
              data-index={index}
              className={`name-tag ${draggedIndex === index ? 'dragging' : ''}`}
              draggable
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
              onTouchStart={(e) => handleTouchStart(e, index)}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              <span className="drag-handle">⋮⋮</span>
              <span>{name}</span>
              <button
                onClick={() => removeName(index)}
                className="remove-button"
                aria-label="Remove name"
              >
                ✕
              </button>
            </div>
          ))
        )}
      </div>

      {names.length > 0 && (
        <div className="name-count">
          Total participants: <strong>{names.length}</strong>
        </div>
      )}
    </div>
  );
};

export default NameInput;
