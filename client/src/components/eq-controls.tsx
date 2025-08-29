import KnobControl from './knob-control';

interface EQControlsProps {
  eq: {
    high: number;
    mid: number;
    low: number;
  };
  onChange: (eq: { high: number; mid: number; low: number }) => void;
  'data-testid'?: string;
}

export default function EQControls({ eq, onChange, 'data-testid': testId }: EQControlsProps) {
  const handleEQChange = (band: 'high' | 'mid' | 'low', value: number) => {
    onChange({ ...eq, [band]: value });
  };

  return (
    <div className="grid grid-cols-3 gap-4" data-testid={testId}>
      <div className="text-center">
        <KnobControl
          value={eq.high}
          onChange={(value) => handleEQChange('high', value)}
          label="HIGH"
          min={-1}
          max={1}
          step={0.01}
          data-testid="eq-high-knob"
        />
      </div>
      <div className="text-center">
        <KnobControl
          value={eq.mid}
          onChange={(value) => handleEQChange('mid', value)}
          label="MID"
          min={-1}
          max={1}
          step={0.01}
          data-testid="eq-mid-knob"
        />
      </div>
      <div className="text-center">
        <KnobControl
          value={eq.low}
          onChange={(value) => handleEQChange('low', value)}
          label="LOW"
          min={-1}
          max={1}
          step={0.01}
          data-testid="eq-low-knob"
        />
      </div>
    </div>
  );
}
