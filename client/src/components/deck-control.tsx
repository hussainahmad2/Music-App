import { DeckState } from '@/types/audio';
import { Card } from '@/components/ui/card';
import WaveformDisplay from './waveform-display';
import TransportControls from './transport-controls';
import EQControls from './eq-controls';
import JogWheel from './jog-wheel';
import VolumeFader from './volume-fader';
import HotCuePad from './hot-cue-pad';
import KnobControl from './knob-control';
import LEDIndicator from './led-indicator';
import VUMeter from './vu-meter';
import { useAudioContext } from '@/hooks/use-audio-context';

interface DeckControlProps {
  deck: DeckState;
  onDeckChange: (deck: DeckState) => void;
  'data-testid'?: string;
}

export default function DeckControl({ deck, onDeckChange, 'data-testid': testId }: DeckControlProps) {
  const { audioEngine } = useAudioContext();

  const handlePlay = () => {
    if (!audioEngine || !deck.track) return;
    
    if (deck.isPlaying) {
      audioEngine.pause(deck.id);
    } else {
      audioEngine.play(deck.id);
    }
    
    onDeckChange({ ...deck, isPlaying: !deck.isPlaying });
  };

  const handleVolumeChange = (volume: number) => {
    if (audioEngine) {
      audioEngine.setVolume(deck.id, volume);
    }
    onDeckChange({ ...deck, volume });
  };

  const handleEQChange = (eq: { high: number; mid: number; low: number }) => {
    if (audioEngine) {
      audioEngine.setEQ(deck.id, eq);
    }
    onDeckChange({ ...deck, eq });
  };

  const handleGainChange = (gain: number) => {
    onDeckChange({ ...deck, gain });
  };

  const handlePitchChange = (pitch: number) => {
    if (audioEngine) {
      audioEngine.setPitch(deck.id, pitch);
    }
    onDeckChange({ ...deck, pitch });
  };

  const handleCue = () => {
    if (audioEngine) {
      audioEngine.seekTo(deck.id, deck.cuePoint);
    }
  };

  const handleSync = () => {
    if (audioEngine) {
      audioEngine.syncDecks();
    }
    onDeckChange({ ...deck, isSynced: !deck.isSynced });
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDuration = (duration: number): string => {
    const mins = Math.floor(duration / 60);
    const secs = Math.floor(duration % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="p-6" data-testid={testId}>
      <Card className={`bg-muted p-6 border-t-4 ${deck.id === 'A' ? 'deck-a' : 'deck-b'}`}>
        <div className="flex items-center justify-between mb-6">
          <h2 className={`text-xl font-bold ${deck.id === 'A' ? 'text-deck-a' : 'text-deck-b'}`}>
            DECK {deck.id}
          </h2>
          <div className="flex items-center space-x-2">
            <LEDIndicator 
              active={deck.isLoaded} 
              color="green"
              data-testid={`deck-${deck.id.toLowerCase()}-loaded-indicator`}
            />
            <span className="text-sm">LOADED</span>
          </div>
        </div>

        {/* Track info display */}
        <div className="bg-background p-4 rounded mb-6">
          <div className="flex justify-between items-start mb-2">
            <div>
              <div className="font-semibold text-lg" data-testid={`deck-${deck.id.toLowerCase()}-track-title`}>
                {deck.track?.title || 'No Track Loaded'}
              </div>
              <div className="text-muted-foreground text-sm" data-testid={`deck-${deck.id.toLowerCase()}-artist`}>
                Artist: {deck.track?.artist || '--'}
              </div>
            </div>
            <div className="text-right">
              <div className="bpm-display" data-testid={`deck-${deck.id.toLowerCase()}-bpm`}>
                {deck.track?.bpm?.toFixed(1) || '---.-'}
              </div>
              <div className="text-xs text-muted-foreground">BPM</div>
            </div>
          </div>
          <div className="time-display text-center" data-testid={`deck-${deck.id.toLowerCase()}-time`}>
            {formatTime(deck.currentTime)} / {deck.track ? formatDuration(deck.track.duration) : '--:--'}
          </div>
        </div>

        {/* Waveform display */}
        <div className="mb-6">
          <WaveformDisplay
            track={deck.track}
            currentTime={deck.currentTime}
            isPlaying={deck.isPlaying}
            data-testid={`deck-${deck.id.toLowerCase()}-waveform`}
          />
        </div>

        {/* Jog wheel */}
        <div className="flex items-center justify-center mb-6">
          <JogWheel
            deckId={deck.id}
            isPlaying={deck.isPlaying}
            onSeek={(time) => {
              if (audioEngine) {
                audioEngine.seekTo(deck.id, time);
              }
              onDeckChange({ ...deck, currentTime: time });
            }}
            data-testid={`deck-${deck.id.toLowerCase()}-jog-wheel`}
          />
        </div>

        {/* Transport controls */}
        <div className="flex justify-center space-x-4 mb-6">
          <TransportControls
            isPlaying={deck.isPlaying}
            isSynced={deck.isSynced}
            onPlay={handlePlay}
            onCue={handleCue}
            onSync={handleSync}
            data-testid={`deck-${deck.id.toLowerCase()}-transport`}
          />
        </div>

        {/* Hot cue pads */}
        <div className="grid grid-cols-4 gap-2 mb-6">
          {[1, 2, 3, 4].map((padNumber) => (
            <HotCuePad
              key={padNumber}
              number={padNumber}
              isActive={deck.hotCues.some(cue => cue.label === padNumber.toString())}
              onTrigger={() => {
                // Handle hot cue trigger
                console.log(`Hot cue ${padNumber} triggered for deck ${deck.id}`);
              }}
              data-testid={`deck-${deck.id.toLowerCase()}-cue-pad-${padNumber}`}
            />
          ))}
        </div>

        {/* EQ and effects */}
        <div className="mb-6">
          <EQControls
            eq={deck.eq}
            onChange={handleEQChange}
            data-testid={`deck-${deck.id.toLowerCase()}-eq`}
          />
        </div>

        {/* Volume fader and gain */}
        <div className="flex items-end justify-center space-x-8">
          <div className="text-center">
            <KnobControl
              value={deck.gain}
              onChange={handleGainChange}
              label="GAIN"
              data-testid={`deck-${deck.id.toLowerCase()}-gain-knob`}
            />
          </div>
          <div className="text-center">
            <VolumeFader
              value={deck.volume}
              onChange={handleVolumeChange}
              data-testid={`deck-${deck.id.toLowerCase()}-volume-fader`}
            />
            <label className="text-xs text-muted-foreground mt-2 block">VOLUME</label>
          </div>
          <VUMeter
            level={deck.vuLevel}
            data-testid={`deck-${deck.id.toLowerCase()}-vu-meter`}
          />
        </div>
      </Card>
    </div>
  );
}
