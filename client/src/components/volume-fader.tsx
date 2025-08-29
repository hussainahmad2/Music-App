import { useRef, useState, useEffect } from 'react';

interface VolumeFaderProps {
  value: number; // 0 to 1
  onChange: (value: number) => void;
  'data-testid'?: string;
}

export default function VolumeFader({ value, onChange, 'data-testid': testId }: VolumeFaderProps) {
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
    const y = e.clientY - rect.top;
    const height = rect.height;
    
    // Invert y coordinate since fader goes from top (1) to bottom (0)
    const newValue = Math.max(0, Math.min(1, 1 - (y / height)));
    onChange(newValue);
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

  // Calculate handle position (inverted since top = 1, bottom = 0)
  const handlePosition = (1 - value) * 100;

  return (
    <div
      ref={faderRef}
      className="fader"
      onMouseDown={handleMouseDown}
      data-testid={testId}
    >
      <div
        className="fader-handle"
        style={{
          top: `${handlePosition}%`,
          transform: 'translateY(-50%)'
        }}
      />
    </div>
  );
}
