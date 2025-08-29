import { DeckState, MixerState } from '@/types/audio';
import KnobControl from './knob-control';
import Crossfader from './crossfader';
import VUMeter from './vu-meter';
import LEDIndicator from './led-indicator';
import { Button } from '@/components/ui/button';
import { useAudioContext } from '@/hooks/use-audio-context';

interface MixerSectionProps {
  mixer: MixerState;
  onMixerChange: (mixer: MixerState) => void;
  deckA: DeckState;
  deckB: DeckState;
  onDeckAChange: (deck: DeckState) => void;
  onDeckBChange: (deck: DeckState) => void;
  'data-testid'?: string;
}

export default function MixerSection({
  mixer,
  onMixerChange,
  deckA,
  deckB,
  onDeckAChange,
  onDeckBChange,
  'data-testid': testId
}: MixerSectionProps) {
  const { audioEngine } = useAudioContext();

  const handleCrossfaderChange = (value: number) => {
    if (audioEngine) {
      audioEngine.setCrossfader(value);
    }
    onMixerChange({ ...mixer, crossfader: value });
  };

  const handleMasterVolumeChange = (volume: number) => {
    if (audioEngine) {
      audioEngine.setMasterVolume(volume);
    }
    onMixerChange({ ...mixer, masterVolume: volume });
  };

  const handleHeadphoneVolumeChange = (volume: number) => {
    onMixerChange({ ...mixer, headphoneVolume: volume });
  };

  const handleCueMixChange = (mix: number) => {
    onMixerChange({ ...mixer, cueMix: mix });
  };

  const toggleAutoSync = () => {
    const newAutoSync = !mixer.autoSync;
    onMixerChange({ ...mixer, autoSync: newAutoSync });
    
    if (newAutoSync && audioEngine) {
      audioEngine.syncDecks();
    }
  };

  return (
    <div className="p-6" data-testid={testId}>
      <h3 className="text-lg font-bold text-center mb-6">MIXER</h3>

      {/* Crossfader section */}
      <div className="text-center mb-8">
        <label className="text-sm text-muted-foreground mb-4 block">CROSSFADER</label>
        <Crossfader
          value={mixer.crossfader}
          onChange={handleCrossfaderChange}
          data-testid="crossfader"
        />
        <div className="flex justify-between text-xs text-muted-foreground mt-2">
          <span className="text-deck-a">A</span>
          <span className="text-deck-b">B</span>
        </div>
      </div>

      {/* Master controls */}
      <div className="space-y-6">
        <div className="text-center">
          <KnobControl
            value={mixer.masterVolume}
            onChange={handleMasterVolumeChange}
            label="MASTER"
            sublabel="VOLUME"
            data-testid="master-volume-knob"
          />
        </div>

        <div className="text-center">
          <KnobControl
            value={mixer.cueMix}
            onChange={handleCueMixChange}
            label="CUE MIX"
            data-testid="cue-mix-knob"
          />
        </div>

        <div className="text-center">
          <KnobControl
            value={mixer.headphoneVolume}
            onChange={handleHeadphoneVolumeChange}
            label="HEADPHONES"
            data-testid="headphone-volume-knob"
          />
        </div>
      </div>

      {/* Master VU meters */}
      <div className="flex justify-center space-x-4 mt-8">
        <div className="text-center">
          <VUMeter
            level={mixer.masterVU.left}
            data-testid="master-vu-left"
          />
          <label className="text-xs text-muted-foreground mt-2 block">L</label>
        </div>
        <div className="text-center">
          <VUMeter
            level={mixer.masterVU.right}
            data-testid="master-vu-right"
          />
          <label className="text-xs text-muted-foreground mt-2 block">R</label>
        </div>
      </div>

      {/* Auto-sync controls */}
      <div className="mt-8 p-4 bg-background rounded border border-border">
        <h4 className="text-sm font-semibold mb-3 text-center">AUTO SYNC</h4>
        <div className="flex justify-center space-x-2 mb-3">
          <LEDIndicator
            active={mixer.autoSync}
            color="green"
            data-testid="auto-sync-indicator"
          />
          <span className="text-xs">ENABLED</span>
        </div>
        <Button
          className="w-full py-2 px-4 bg-primary text-primary-foreground rounded text-sm font-semibold hover:bg-primary/80 transition-colors"
          onClick={toggleAutoSync}
          data-testid="beat-match-button"
        >
          BEAT MATCH
        </Button>
      </div>
    </div>
  );
}
