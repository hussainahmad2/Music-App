import { useEffect, useRef } from 'react';
import { AudioTrack } from '@/types/audio';

interface WaveformDisplayProps {
  track: AudioTrack | null;
  currentTime: number;
  isPlaying: boolean;
  'data-testid'?: string;
}

export default function WaveformDisplay({ 
  track, 
  currentTime, 
  isPlaying, 
  'data-testid': testId 
}: WaveformDisplayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      const { width, height } = canvas;
      
      // Clear canvas
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, width, height);

      if (!track) {
        // Show "Load a track" message
        ctx.fillStyle = '#666';
        ctx.font = '14px Inter';
        ctx.textAlign = 'center';
        ctx.fillText('Load a track to see waveform', width / 2, height / 2);
        return;
      }

      // Generate mock waveform data if not available
      const waveformData = track.waveformData || generateMockWaveform(width);
      const progress = track.duration > 0 ? currentTime / track.duration : 0;
      const progressX = width * progress;

      // Draw waveform bars
      const barWidth = width / waveformData.length;
      
      for (let i = 0; i < waveformData.length; i++) {
        const x = i * barWidth;
        const barHeight = waveformData[i] * height * 0.8;
        const y = (height - barHeight) / 2;

        // Choose color based on progress
        ctx.fillStyle = x < progressX ? '#0088cc' : '#00d4ff';
        ctx.fillRect(x, y, Math.max(barWidth - 1, 1), barHeight);
      }

      // Draw progress line
      if (progress > 0) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(progressX, 0);
        ctx.lineTo(progressX, height);
        ctx.stroke();
      }

      // Add beat markers if BPM is available
      if (track.bpm && track.duration > 0) {
        const beatInterval = 60 / track.bpm; // seconds per beat
        const beatsCount = Math.floor(track.duration / beatInterval);
        
        ctx.strokeStyle = '#ff6b35';
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 4]);
        
        for (let i = 0; i < beatsCount; i++) {
          const beatTime = i * beatInterval;
          const beatX = (beatTime / track.duration) * width;
          
          ctx.beginPath();
          ctx.moveTo(beatX, 0);
          ctx.lineTo(beatX, height);
          ctx.stroke();
        }
        
        ctx.setLineDash([]);
      }
    };

    const animate = () => {
      draw();
      if (isPlaying) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    // Initial draw
    draw();

    // Start animation if playing
    if (isPlaying) {
      animate();
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [track, currentTime, isPlaying]);

  const generateMockWaveform = (width: number): number[] => {
    const points = Math.min(width / 2, 200); // Limit number of points
    const waveform: number[] = [];
    
    for (let i = 0; i < points; i++) {
      // Generate semi-realistic waveform with some variation
      const base = Math.sin(i * 0.1) * 0.5 + 0.5;
      const noise = Math.random() * 0.3;
      const envelope = Math.sin((i / points) * Math.PI); // Fade in/out at edges
      waveform.push((base + noise) * envelope);
    }
    
    return waveform;
  };

  return (
    <div className="waveform" data-testid={testId}>
      <canvas
        ref={canvasRef}
        width={800}
        height={80}
        className="w-full h-full"
        style={{ display: 'block' }}
      />
    </div>
  );
}
