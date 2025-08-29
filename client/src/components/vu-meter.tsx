import { useEffect, useState } from 'react';

interface VUMeterProps {
  level: number; // 0 to 1
  'data-testid'?: string;
}

export default function VUMeter({ level, 'data-testid': testId }: VUMeterProps) {
  const [displayLevel, setDisplayLevel] = useState(0);

  useEffect(() => {
    // Smooth level transitions
    const targetLevel = Math.max(0, Math.min(1, level));
    
    const animationFrame = requestAnimationFrame(() => {
      setDisplayLevel(prev => {
        const diff = targetLevel - prev;
        const speed = 0.1;
        return prev + diff * speed;
      });
    });

    return () => cancelAnimationFrame(animationFrame);
  }, [level]);

  // Convert level to percentage for height
  const fillHeight = displayLevel * 100;

  return (
    <div className="vu-meter" data-testid={testId}>
      <div
        className="vu-meter-fill"
        style={{
          height: `${fillHeight}%`
        }}
      />
    </div>
  );
}
