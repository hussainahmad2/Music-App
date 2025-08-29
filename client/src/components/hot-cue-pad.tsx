interface HotCuePadProps {
  number: number;
  isActive: boolean;
  onTrigger: () => void;
  'data-testid'?: string;
}

export default function HotCuePad({ number, isActive, onTrigger, 'data-testid': testId }: HotCuePadProps) {
  return (
    <div
      className={`cue-pad ${isActive ? 'active' : ''}`}
      onClick={onTrigger}
      data-testid={testId}
    >
      {number}
    </div>
  );
}
