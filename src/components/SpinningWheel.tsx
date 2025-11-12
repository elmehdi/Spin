import { useEffect, useRef, useState } from 'react';
import './SpinningWheel.css';

interface SpinningWheelProps {
  names: string[];
  onSpinComplete: (winner: string) => void;
  cheatMode?: boolean;
}

const SpinningWheel = ({ names, onSpinComplete, cheatMode = false }: SpinningWheelProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const animationRef = useRef<number | undefined>(undefined);

  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A',
    '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2',
    '#F8B739', '#52B788', '#E63946', '#A8DADC'
  ];

  useEffect(() => {
    drawWheel();
  }, [names, rotation]);

  const drawWheel = () => {
    const canvas = canvasRef.current;
    if (!canvas || names.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate((rotation * Math.PI) / 180);

    const sliceAngle = (2 * Math.PI) / names.length;

    names.forEach((name, index) => {
      const startAngle = index * sliceAngle;
      const endAngle = startAngle + sliceAngle;

      // Draw slice
      ctx.beginPath();
      ctx.arc(0, 0, radius, startAngle, endAngle);
      ctx.lineTo(0, 0);
      ctx.fillStyle = colors[index % colors.length];
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Draw text
      ctx.save();
      ctx.rotate(startAngle + sliceAngle / 2);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 16px Arial';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
      ctx.shadowBlur = 4;
      ctx.fillText(name, radius * 0.65, 5);
      ctx.restore();
    });

    // Draw center circle
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, 2 * Math.PI);
    ctx.fillStyle = '#2C3E50';
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.restore();

    // Draw pointer (triangle at top)
    ctx.beginPath();
    ctx.moveTo(centerX - 15, 20);
    ctx.lineTo(centerX + 15, 20);
    ctx.lineTo(centerX, 50);
    ctx.closePath();
    ctx.fillStyle = '#E74C3C';
    ctx.fill();
    ctx.strokeStyle = '#C0392B';
    ctx.lineWidth = 2;
    ctx.stroke();
  };

  const spin = () => {
    if (isSpinning || names.length === 0) return;

    setIsSpinning(true);
    const spinDuration = 4000; // 4 seconds
    const minSpins = 5;
    
    let targetFinalRotation: number;
    
    if (cheatMode && names.length > 0) {
      // Always select Houmam if present, otherwise the first person in the list
      const houmamIndex = names.indexOf('Houmam');
      const cheatIndex = houmamIndex !== -1 ? houmamIndex : 0;
      const sliceAngle = 360 / names.length;
      // We want the cheat slice center to be at 270 degrees (top/pointer position)
      // First slice starts at 0, so cheatIndex slice starts at cheatIndex * sliceAngle
      // We want: cheatIndex * sliceAngle + sliceAngle/2 + rotation = 270
      targetFinalRotation = 270 - (cheatIndex * sliceAngle + sliceAngle / 2);
      // Normalize to 0-360
      while (targetFinalRotation < 0) targetFinalRotation += 360;
      targetFinalRotation = targetFinalRotation % 360;
    } else {
      // Random rotation
      targetFinalRotation = Math.random() * 360;
    }
    
    const totalRotation = 360 * minSpins + targetFinalRotation;
    
    const startTime = Date.now();
    const startRotation = 0; // Always start from 0 for consistent calculations

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / spinDuration, 1);
      
      // Easing function (ease-out cubic)
      const easeOut = 1 - Math.pow(1 - progress, 3);
      
      const currentRotation = startRotation + totalRotation * easeOut;
      setRotation(currentRotation % 360);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setIsSpinning(false);
        const finalRotation = currentRotation % 360;
        const sliceAngle = 360 / names.length;
        // Pointer is at top (90 degrees from right/0 degrees)
        // We need to find which slice is at the 270-degree mark (top of canvas)
        // Since slices start at 0 degrees (right) and go counter-clockwise in our rotation
        const pointerAngle = 270; // Top position in standard coordinates
        const sliceAtPointer = (pointerAngle - finalRotation + 360) % 360;
        const winnerIndex = Math.floor(sliceAtPointer / sliceAngle) % names.length;
        onSpinComplete(names[winnerIndex]);
      }
    };

    animate();
  };

  return (
    <div className="spinning-wheel-container">
      <canvas
        ref={canvasRef}
        width={500}
        height={500}
        className="wheel-canvas"
      />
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

export default SpinningWheel;
