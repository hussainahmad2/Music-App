import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { AudioEngine } from '@/lib/audio-engine';

interface AudioContextType {
  audioEngine: AudioEngine | null;
  isInitialized: boolean;
  initializeAudio: () => Promise<void>;
}

const AudioContext = createContext<AudioContextType>({
  audioEngine: null,
  isInitialized: false,
  initializeAudio: async () => {},
});

export function useAudioContext() {
  return useContext(AudioContext);
}

interface AudioProviderProps {
  children: ReactNode;
}

export function AudioProvider({ children }: AudioProviderProps) {
  const [audioEngine, setAudioEngine] = useState<AudioEngine | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  const initializeAudio = async () => {
    try {
      const engine = new AudioEngine();
      setAudioEngine(engine);
      setIsInitialized(true);
    } catch (error) {
      console.error('Failed to initialize audio:', error);
    }
  };

  useEffect(() => {
    // Auto-initialize on first user interaction
    const handleUserInteraction = () => {
      if (!isInitialized) {
        initializeAudio();
      }
      document.removeEventListener('click', handleUserInteraction);
      document.removeEventListener('keydown', handleUserInteraction);
    };

    document.addEventListener('click', handleUserInteraction);
    document.addEventListener('keydown', handleUserInteraction);

    return () => {
      document.removeEventListener('click', handleUserInteraction);
      document.removeEventListener('keydown', handleUserInteraction);
    };
  }, [isInitialized]);

  return (
    <AudioContext.Provider value={{ audioEngine, isInitialized, initializeAudio }}>
      {children}
    </AudioContext.Provider>
  );
}
