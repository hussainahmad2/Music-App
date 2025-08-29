import { useState, useEffect, useRef } from 'react';
import { BeatDetector } from '@/lib/beat-detection';
import { BeatDetectionResult } from '@/types/audio';
import { useAudioContext } from './use-audio-context';

export function useBeatDetection(deckId: 'A' | 'B') {
  const { audioEngine, isInitialized } = useAudioContext();
  const [beatData, setBeatData] = useState<BeatDetectionResult | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const beatDetectorRef = useRef<BeatDetector | null>(null);
  const animationFrameRef = useRef<number>();

  useEffect(() => {
    if (!isInitialized || !audioEngine) return;

    // Initialize beat detector
    const audioContext = (audioEngine as any).audioContext;
    beatDetectorRef.current = new BeatDetector(audioContext);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isInitialized, audioEngine]);

  const startDetection = () => {
    if (!beatDetectorRef.current || isDetecting) return;

    setIsDetecting(true);

    const detectLoop = () => {
      if (!beatDetectorRef.current || !isDetecting) return;

      const result = beatDetectorRef.current.detectBeats();
      if (result) {
        setBeatData(result);
      }

      animationFrameRef.current = requestAnimationFrame(detectLoop);
    };

    detectLoop();
  };

  const stopDetection = () => {
    setIsDetecting(false);
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (beatDetectorRef.current) {
      beatDetectorRef.current.reset();
    }
    setBeatData(null);
  };

  return {
    beatData,
    isDetecting,
    startDetection,
    stopDetection,
  };
}
