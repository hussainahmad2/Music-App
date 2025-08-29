import { useRef, useState, useEffect } from 'react';

interface JogWheelProps {
  deckId: 'A' | 'B';
  isPlaying: boolean;
  onSeek: (time: number) => void;
  'data-testid'?: string;
}

export default function JogWheel({ deckId, isPlaying, onSeek, 'data-testid': testId }: JogWheelProps) {
  const wheelRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [lastAngle, setLastAngle] = useState(0);

  useEffect(() => {
    // Animate rotation when playing
    let animationFrame: number;
    
    if (isPlaying) {
      const animate = () => {
        setRotation(prev => (prev + 1) % 360);
        animationFrame = requestAnimationFrame(animate);
      };
      animate();
    }

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [isPlaying]);

  const getAngleFromCenter = (clientX: number, clientY: number): number => {
    if (!wheelRef.current) return 0;
    
    const rect = wheelRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    return Math.atan2(clientY - centerY, clientX - centerX) * (180 / Math.PI);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setLastAngle(getAngleFromCenter(e.clientX, e.clientY));
    e.preventDefault();
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    
    const currentAngle = getAngleFromCenter(e.clientX, e.clientY);
    const angleDiff = currentAngle - lastAngle;
    
    // Update rotation
    setRotation(prev => prev + angleDiff);
    setLastAngle(currentAngle);
    
    // Trigger seek based on rotation change
    // This is a simplified implementation
    const seekAmount = angleDiff * 0.01; // Adjust sensitivity
    onSeek(Math.max(0, seekAmount));
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      const handleGlobalMouseMove = (e: MouseEvent) => {
        const currentAngle = getAngleFromCenter(e.clientX, e.clientY);
        const angleDiff = currentAngle - lastAngle;
        
        setRotation(prev => prev + angleDiff);
        setLastAngle(currentAngle);
        
        const seekAmount = angleDiff * 0.01;
        onSeek(Math.max(0, seekAmount));
      };

      const handleGlobalMouseUp = () => {
        setIsDragging(false);
      };

      document.addEventListener('mousemove', handleGlobalMouseMove);
      document.addEventListener('mouseup', handleGlobalMouseUp);

      return () => {
        document.removeEventListener('mousemove', handleGlobalMouseMove);
        document.removeEventListener('mouseup', handleGlobalMouseUp);
      };
    }
  }, [isDragging, lastAngle, onSeek]);

  return (
    <div
      ref={wheelRef}
      className={`jog-wheel ${deckId === 'B' ? 'deck-b' : ''} ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      onMouseDown={handleMouseDown}
      style={{
        transform: `rotate(${rotation}deg)`,
        transition: isDragging ? 'none' : 'transform 0.1s ease-out'
      }}
      data-testid={testId}
    >
      {/* Inner circle with markers */}
      <div className="absolute inset-4 rounded-full border border-muted-foreground">
        {/* Add some visual markers */}
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-6 bg-muted-foreground rounded"
            style={{
              top: '10px',
              left: '50%',
              transformOrigin: '50% 65px',
              transform: `translateX(-50%) rotate(${i * 45}deg)`
            }}
          />
        ))}
      </div>
    </div>
  );
}
