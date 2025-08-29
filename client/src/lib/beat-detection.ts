import { BeatDetectionResult } from "@/types/audio";

export class BeatDetector {
  private audioContext: AudioContext;
  private analyser: AnalyserNode;
  private bufferLength: number;
  private dataArray: Uint8Array;
  private previousPeaks: number[] = [];
  private beatTimes: number[] = [];

  constructor(audioContext: AudioContext) {
    this.audioContext = audioContext;
    this.analyser = audioContext.createAnalyser();
    this.analyser.fftSize = 2048;
    this.bufferLength = this.analyser.frequencyBinCount;
    this.dataArray = new Uint8Array(this.bufferLength);
  }

  connect(source: AudioNode): void {
    source.connect(this.analyser);
  }

  detectBeats(): BeatDetectionResult | null {
    this.analyser.getByteFrequencyData(this.dataArray);
    
    // Focus on kick drum frequencies (20-120 Hz)
    const lowFreqData = this.dataArray.slice(0, Math.floor(this.bufferLength * 0.1));
    const energy = this.calculateEnergy(lowFreqData);
    
    // Detect peaks
    const threshold = this.calculateThreshold();
    const currentTime = this.audioContext.currentTime;
    
    if (energy > threshold) {
      this.beatTimes.push(currentTime);
      
      // Keep only recent beats (last 10 seconds)
      this.beatTimes = this.beatTimes.filter(time => currentTime - time < 10);
      
      // Calculate BPM from recent beats
      const bpm = this.calculateBPM();
      
      return {
        bpm,
        beats: [...this.beatTimes],
        confidence: this.calculateConfidence()
      };
    }
    
    return null;
  }

  private calculateEnergy(frequencyData: Uint8Array): number {
    return frequencyData.reduce((sum, value) => sum + value * value, 0) / frequencyData.length;
  }

  private calculateThreshold(): number {
    // Adaptive threshold based on recent energy levels
    const recentPeaks = this.previousPeaks.slice(-20);
    if (recentPeaks.length === 0) return 1000;
    
    const average = recentPeaks.reduce((sum, peak) => sum + peak, 0) / recentPeaks.length;
    return average * 1.3; // 30% above average
  }

  private calculateBPM(): number {
    if (this.beatTimes.length < 2) return 0;
    
    const intervals = [];
    for (let i = 1; i < this.beatTimes.length; i++) {
      intervals.push(this.beatTimes[i] - this.beatTimes[i - 1]);
    }
    
    // Calculate average interval
    const avgInterval = intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length;
    
    // Convert to BPM
    return 60 / avgInterval;
  }

  private calculateConfidence(): number {
    if (this.beatTimes.length < 4) return 0.1;
    
    // Calculate variance in beat intervals
    const intervals = [];
    for (let i = 1; i < this.beatTimes.length; i++) {
      intervals.push(this.beatTimes[i] - this.beatTimes[i - 1]);
    }
    
    const avgInterval = intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length;
    const variance = intervals.reduce((sum, interval) => sum + Math.pow(interval - avgInterval, 2), 0) / intervals.length;
    
    // Lower variance = higher confidence
    return Math.max(0, 1 - (variance / avgInterval));
  }

  reset(): void {
    this.previousPeaks = [];
    this.beatTimes = [];
  }
}
