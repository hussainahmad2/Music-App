import { Play, Pause, SkipBack, RotateCcw } from 'lucide-react';

interface TransportControlsProps {
  isPlaying: boolean;
  isSynced: boolean;
  onPlay: () => void;
  onCue: () => void;
  onSync: () => void;
  'data-testid'?: string;
}

export default function TransportControls({
  isPlaying,
  isSynced,
  onPlay,
  onCue,
  onSync,
  'data-testid': testId
}: TransportControlsProps) {
  return (
    <div className="flex space-x-4" data-testid={testId}>
      <button
        className="transport-btn"
        onClick={onCue}
        title="Cue"
        data-testid="cue-button"
      >
        <SkipBack className="w-5 h-5" />
      </button>
      
      <button
        className={`transport-btn ${isPlaying ? 'active' : ''}`}
        onClick={onPlay}
        title={isPlaying ? 'Pause' : 'Play'}
        data-testid="play-pause-button"
      >
        {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
      </button>
      
      <button
        className={`transport-btn ${isSynced ? 'active' : ''}`}
        onClick={onSync}
        title="Sync"
        data-testid="sync-button"
      >
        <RotateCcw className="w-5 h-5" />
      </button>
    </div>
  );
}
