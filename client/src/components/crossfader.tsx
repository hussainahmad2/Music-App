import { useRef, useState, useEffect } from 'react';

interface CrossfaderProps {
  value: number; // -1 to 1 (A to B)
  onChange: (value: number) => void;
  'data-testid'?: string;
}

export default function Crossfader({ value, onChange, 'data-testid': testId }: CrossfaderProps) {
  const faderRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    updateValueFromEvent(e);
    e.preventDefault();
  };

  const updateValueFromEvent = (e: React.MouseEvent | MouseEvent) => {
    if (!faderRef.current) return;

    const rect = faderRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const width = rect.width;
    
    // Convert position to -1 to 1 range
    const newValue = (x / width) * 2 - 1;
    const clampedValue = Math.max(-1, Math.min(1, newValue));
    onChange(clampedValue);
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      updateValueFromEvent(e);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  // Calculate handle position (convert -1 to 1 range to 0 to 100%)
  const handlePosition = ((value + 1) / 2) * 100;

  return (
    <div
      ref={faderRef}
      className="crossfader"
      onMouseDown={handleMouseDown}
      data-testid={testId}
    >
      <div
        className="crossfader-handle"
        style={{
          left: `${handlePosition}%`,
          transform: 'translate(-50%, -50%)'
        }}
      />
    </div>
  );
}
