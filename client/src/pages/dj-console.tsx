import { useState } from 'react';
import { AudioProvider } from '@/hooks/use-audio-context';
import DeckControl from '@/components/deck-control';
import MixerSection from '@/components/mixer-section';
import MusicLibrary from '@/components/music-library';
import { DeckState, MixerState } from '@/types/audio';
import { useMusicLibrary } from '@/hooks/use-music-library';

export default function DJConsole() {
  const { tracks } = useMusicLibrary();
  
  const [deckA, setDeckA] = useState<DeckState>({
    id: 'A',
    track: null,
    isPlaying: false,
    isLoaded: false,
    currentTime: 0,
    volume: 0.8,
    gain: 0.5,
    eq: { high: 0, mid: 0, low: 0 },
    pitch: 1.0,
    tempo: 1.0,
    isSynced: false,
    cuePoint: 0,
    hotCues: [],
    vuLevel: 0,
  });

  const [deckB, setDeckB] = useState<DeckState>({
    id: 'B',
    track: null,
    isPlaying: false,
    isLoaded: false,
    currentTime: 0,
    volume: 0.8,
    gain: 0.5,
    eq: { high: 0, mid: 0, low: 0 },
    pitch: 1.0,
    tempo: 1.0,
    isSynced: false,
    cuePoint: 0,
    hotCues: [],
    vuLevel: 0,
  });

  const [mixer, setMixer] = useState<MixerState>({
    crossfader: 0,
    masterVolume: 0.8,
    headphoneVolume: 0.5,
    cueMix: 0.5,
    masterVU: { left: 0, right: 0 },
    autoSync: false,
  });

  const [isLibraryExpanded, setIsLibraryExpanded] = useState(true);

  return (
    <AudioProvider>
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        {/* Header */}
        <header className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-3xl font-bold text-primary font-digital">
                OtoDecks Pro
              </h1>
              <div className="flex items-center space-x-2">
                <div className="led-indicator active-green" data-testid="system-status-led"></div>
                <span className="text-sm text-muted-foreground">System Ready</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {/* Master volume control */}
              <div className="flex items-center space-x-2">
                <i className="fas fa-volume-up text-primary"></i>
                <div className="w-24 h-2 bg-muted rounded-full">
                  <div 
                    className="h-full bg-primary rounded-full transition-all duration-200"
                    style={{ width: `${mixer.masterVolume * 100}%` }}
                  ></div>
                </div>
              </div>
              {/* Recording indicator */}
              <div className="flex items-center space-x-2">
                <div className="led-indicator active-red animate-pulse" data-testid="recording-indicator"></div>
                <span className="text-sm text-destructive">REC</span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Interface */}
        <div className="flex-1 flex">
          {/* Deck A */}
          <div className="flex-1 bg-card border-r border-border">
            <DeckControl
              deck={deckA}
              onDeckChange={setDeckA}
              data-testid="deck-a"
            />
          </div>

          {/* Mixer Section */}
          <div className="w-64 bg-muted border-r border-border">
            <MixerSection
              mixer={mixer}
              onMixerChange={setMixer}
              deckA={deckA}
              deckB={deckB}
              onDeckAChange={setDeckA}
              onDeckBChange={setDeckB}
              data-testid="mixer-section"
            />
          </div>

          {/* Deck B */}
          <div className="flex-1 bg-card">
            <DeckControl
              deck={deckB}
              onDeckChange={setDeckB}
              data-testid="deck-b"
            />
          </div>
        </div>

        {/* Music Library */}
        <div className="bg-card border-t border-border">
          <MusicLibrary
            isExpanded={isLibraryExpanded}
            onToggleExpanded={setIsLibraryExpanded}
            onLoadTrack={(track, deckId) => {
              const setDeck = deckId === 'A' ? setDeckA : setDeckB;
              setDeck(prev => ({
                ...prev,
                track,
                isLoaded: true,
              }));
            }}
            data-testid="music-library"
          />
        </div>
      </div>
    </AudioProvider>
  );
}
