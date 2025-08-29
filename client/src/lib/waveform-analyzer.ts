import { WaveformData } from "@/types/audio";

export class WaveformAnalyzer {
  static generateWaveform(audioBuffer: AudioBuffer, samples: number = 1000): WaveformData {
    const channelData = audioBuffer.getChannelData(0); // Use first channel
    const blockSize = Math.floor(channelData.length / samples);
    const peaks: number[] = [];

    for (let i = 0; i < samples; i++) {
      const start = i * blockSize;
      const end = start + blockSize;
      let max = 0;

      for (let j = start; j < end; j++) {
        const sample = Math.abs(channelData[j]);
        if (sample > max) {
          max = sample;
        }
      }

      peaks.push(max);
    }

    return {
      peaks,
      length: audioBuffer.length,
      sampleRate: audioBuffer.sampleRate
    };
  }

  static async generateWaveformFromFile(file: File, samples: number = 1000): Promise<WaveformData> {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const arrayBuffer = await file.arrayBuffer();
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
    return this.generateWaveform(audioBuffer, samples);
  }

  static renderWaveform(
    canvas: HTMLCanvasElement,
    waveformData: WaveformData,
    options: {
      color?: string;
      backgroundColor?: string;
      progress?: number;
      progressColor?: string;
    } = {}
  ): void {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const {
      color = '#00d4ff',
      backgroundColor = '#0a0a0a',
      progress = 0,
      progressColor = '#0088cc'
    } = options;

    const { width, height } = canvas;
    const { peaks } = waveformData;

    // Clear canvas
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, width, height);

    // Calculate bar width
    const barWidth = width / peaks.length;
    const progressX = width * progress;

    // Draw waveform bars
    for (let i = 0; i < peaks.length; i++) {
      const x = i * barWidth;
      const barHeight = peaks[i] * height * 0.8; // 80% of canvas height
      const y = (height - barHeight) / 2;

      // Choose color based on progress
      ctx.fillStyle = x < progressX ? progressColor : color;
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
  }

  static getWaveformHeight(waveformData: WaveformData, position: number): number {
    const index = Math.floor(position * waveformData.peaks.length);
    return waveformData.peaks[index] || 0;
  }
}
