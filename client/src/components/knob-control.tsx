import { useRef, useState, useEffect } from 'react';

interface KnobControlProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label: string;
  sublabel?: string;
  'data-testid'?: string;
}

export default function KnobControl({
  value,
  onChange,
  min = 0,
  max = 1,
  step = 0.01,
  label,
  sublabel,
  'data-testid': testId
}: KnobControlProps) {
  const knobRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [lastY, setLastY] = useState(0);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setLastY(e.clientY);
    e.preventDefault();
  };

  const updateValue = (deltaY: number) => {
    const sensitivity = 0.005; // Adjust sensitivity
    const range = max - min;
    const delta = -deltaY * sensitivity * range; // Negative for natural direction
    
    const newValue = Math.max(min, Math.min(max, value + delta));
    const steppedValue = Math.round(newValue / step) * step;
    onChange(steppedValue);
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaY = e.clientY - lastY;
      updateValue(deltaY);
      setLastY(e.clientY);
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
  }, [isDragging, lastY, value, min, max, step]);

  // Calculate rotation angle (-135deg to 135deg for 270 degree range)
  const normalizedValue = (value - min) / (max - min);
  const rotation = (normalizedValue * 270) - 135;

  return (
    <div className="text-center" data-testid={testId}>
      <div
        ref={knobRef}
        className="knob mx-auto mb-2"
        onMouseDown={handleMouseDown}
        style={{
          transform: `rotate(${rotation}deg)`,
          cursor: isDragging ? 'grabbing' : 'grab'
        }}
      />
      <label className="text-xs text-muted-foreground block">{label}</label>
      {sublabel && (
        <label className="text-xs text-muted-foreground block">{sublabel}</label>
      )}
    </div>
  );
}
