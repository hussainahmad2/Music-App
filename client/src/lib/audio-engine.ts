import { AudioTrack, DeckState, BeatDetectionResult } from "@/types/audio";

export class AudioEngine {
  private audioContext: AudioContext;
  private deckA: AudioDeckEngine;
  private deckB: AudioDeckEngine;
  private masterGain: GainNode;
  private crossfader: GainNode;
  private analyserA: AnalyserNode;
  private analyserB: AnalyserNode;

  constructor() {
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.masterGain = this.audioContext.createGain();
    this.crossfader = this.audioContext.createGain();
    
    this.analyserA = this.audioContext.createAnalyser();
    this.analyserB = this.audioContext.createAnalyser();
    
    this.analyserA.fftSize = 2048;
    this.analyserB.fftSize = 2048;
    
    this.deckA = new AudioDeckEngine(this.audioContext, 'A');
    this.deckB = new AudioDeckEngine(this.audioContext, 'B');
    
    // Connect audio graph
    this.deckA.connect(this.analyserA);
    this.deckB.connect(this.analyserB);
    
    this.analyserA.connect(this.masterGain);
    this.analyserB.connect(this.masterGain);
    
    this.masterGain.connect(this.audioContext.destination);
  }

  async loadTrack(track: AudioTrack, deck: 'A' | 'B'): Promise<void> {
    const deckEngine = deck === 'A' ? this.deckA : this.deckB;
    await deckEngine.loadTrack(track);
  }

  play(deck: 'A' | 'B'): void {
    const deckEngine = deck === 'A' ? this.deckA : this.deckB;
    deckEngine.play();
  }

  pause(deck: 'A' | 'B'): void {
    const deckEngine = deck === 'A' ? this.deckA : this.deckB;
    deckEngine.pause();
  }

  setVolume(deck: 'A' | 'B', volume: number): void {
    const deckEngine = deck === 'A' ? this.deckA : this.deckB;
    deckEngine.setVolume(volume);
  }

  setEQ(deck: 'A' | 'B', eq: { high: number; mid: number; low: number }): void {
    const deckEngine = deck === 'A' ? this.deckA : this.deckB;
    deckEngine.setEQ(eq);
  }

  setPitch(deck: 'A' | 'B', pitch: number): void {
    const deckEngine = deck === 'A' ? this.deckA : this.deckB;
    deckEngine.setPitch(pitch);
  }

  setCrossfader(value: number): void {
    // -1 = full A, 0 = center, 1 = full B
    const deckAGain = Math.cos((value + 1) * Math.PI / 4);
    const deckBGain = Math.sin((value + 1) * Math.PI / 4);
    
    this.deckA.setCrossfaderGain(deckAGain);
    this.deckB.setCrossfaderGain(deckBGain);
  }

  setMasterVolume(volume: number): void {
    this.masterGain.gain.value = volume;
  }

  getVULevel(deck: 'A' | 'B'): number {
    const analyser = deck === 'A' ? this.analyserA : this.analyserB;
    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(dataArray);
    
    // Calculate RMS level
    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) {
      sum += dataArray[i] * dataArray[i];
    }
    const rms = Math.sqrt(sum / dataArray.length);
    return rms / 255; // Normalize to 0-1
  }

  getCurrentTime(deck: 'A' | 'B'): number {
    const deckEngine = deck === 'A' ? this.deckA : this.deckB;
    return deckEngine.getCurrentTime();
  }

  seekTo(deck: 'A' | 'B', time: number): void {
    const deckEngine = deck === 'A' ? this.deckA : this.deckB;
    deckEngine.seekTo(time);
  }

  async detectBeat(deck: 'A' | 'B'): Promise<BeatDetectionResult | null> {
    const deckEngine = deck === 'A' ? this.deckA : this.deckB;
    return deckEngine.detectBeat();
  }

  syncDecks(): void {
    if (this.deckA.isPlaying() && this.deckB.isPlaying()) {
      const bpmA = this.deckA.getBPM();
      const bpmB = this.deckB.getBPM();
      
      if (bpmA && bpmB) {
        // Sync deck B to deck A
        const pitchAdjustment = bpmA / bpmB;
        this.deckB.setPitch(pitchAdjustment);
      }
    }
  }
}

class AudioDeckEngine {
  private audioContext: AudioContext;
  private deckId: 'A' | 'B';
  private audioBuffer: AudioBuffer | null = null;
  private source: AudioBufferSourceNode | null = null;
  private gainNode: GainNode;
  private eqHigh: BiquadFilterNode;
  private eqMid: BiquadFilterNode;
  private eqLow: BiquadFilterNode;
  private pitchShift: AudioWorkletNode | null = null;
  private isPlaying = false;
  private startTime = 0;
  private pauseTime = 0;
  private currentTrack: AudioTrack | null = null;

  constructor(audioContext: AudioContext, deckId: 'A' | 'B') {
    this.audioContext = audioContext;
    this.deckId = deckId;
    
    this.gainNode = audioContext.createGain();
    
    // Create EQ filters
    this.eqHigh = audioContext.createBiquadFilter();
    this.eqMid = audioContext.createBiquadFilter();
    this.eqLow = audioContext.createBiquadFilter();
    
    this.eqHigh.type = 'highshelf';
    this.eqHigh.frequency.value = 8000;
    this.eqMid.type = 'peaking';
    this.eqMid.frequency.value = 1000;
    this.eqMid.Q.value = 0.5;
    this.eqLow.type = 'lowshelf';
    this.eqLow.frequency.value = 200;
    
    // Connect EQ chain
    this.eqHigh.connect(this.eqMid);
    this.eqMid.connect(this.eqLow);
    this.eqLow.connect(this.gainNode);
  }

  async loadTrack(track: AudioTrack): Promise<void> {
    try {
      const response = await fetch(`/api/audio/${track.filename}`);
      const arrayBuffer = await response.arrayBuffer();
      this.audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
      this.currentTrack = track;
    } catch (error) {
      console.error('Failed to load track:', error);
      throw error;
    }
  }

  play(): void {
    if (!this.audioBuffer) return;
    
    if (this.source) {
      this.source.stop();
    }
    
    this.source = this.audioContext.createBufferSource();
    this.source.buffer = this.audioBuffer;
    this.source.connect(this.eqHigh);
    
    const offset = this.pauseTime;
    this.source.start(0, offset);
    this.startTime = this.audioContext.currentTime - offset;
    this.isPlaying = true;
  }

  pause(): void {
    if (this.source && this.isPlaying) {
      this.pauseTime = this.audioContext.currentTime - this.startTime;
      this.source.stop();
      this.isPlaying = false;
    }
  }

  setVolume(volume: number): void {
    this.gainNode.gain.value = volume;
  }

  setEQ(eq: { high: number; mid: number; low: number }): void {
    this.eqHigh.gain.value = eq.high;
    this.eqMid.gain.value = eq.mid;
    this.eqLow.gain.value = eq.low;
  }

  setPitch(pitch: number): void {
    // For simplicity, we'll just adjust playback rate
    // In a real implementation, you'd use a pitch-shifting algorithm
    if (this.source) {
      this.source.playbackRate.value = pitch;
    }
  }

  setCrossfaderGain(gain: number): void {
    this.gainNode.gain.value *= gain;
  }

  getCurrentTime(): number {
    if (this.isPlaying) {
      return this.audioContext.currentTime - this.startTime;
    }
    return this.pauseTime;
  }

  seekTo(time: number): void {
    this.pauseTime = time;
    if (this.isPlaying) {
      this.pause();
      this.play();
    }
  }

  isPlaying(): boolean {
    return this.isPlaying;
  }

  getBPM(): number | null {
    return this.currentTrack?.bpm || null;
  }

  async detectBeat(): Promise<BeatDetectionResult | null> {
    // Simplified beat detection - would use more sophisticated algorithm in real implementation
    if (!this.currentTrack?.bpm) return null;
    
    return {
      bpm: this.currentTrack.bpm,
      beats: [], // Would contain actual beat timestamps
      confidence: 0.8
    };
  }

  connect(destination: AudioNode): void {
    this.gainNode.connect(destination);
  }
}
