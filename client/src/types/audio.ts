export interface AudioTrack {
  id: string;
  filename: string;
  title: string;
  artist: string;
  album?: string;
  duration: number; // in seconds
  bpm?: number;
  key?: string;
  genre?: string;
  fileSize: number;
  mimeType: string;
  waveformData?: number[];
  audioBuffer?: AudioBuffer;
  url?: string;
}

export interface DeckState {
  id: 'A' | 'B';
  track: AudioTrack | null;
  isPlaying: boolean;
  isLoaded: boolean;
  currentTime: number;
  volume: number;
  gain: number;
  eq: {
    high: number;
    mid: number;
    low: number;
  };
  pitch: number;
  tempo: number;
  isSynced: boolean;
  cuePoint: number;
  hotCues: CuePoint[];
  vuLevel: number;
}

export interface CuePoint {
  id: string;
  position: number; // in seconds
  label?: string;
  color: string;
  type: 'cue' | 'loop_in' | 'loop_out';
}

export interface MixerState {
  crossfader: number; // -1 to 1 (A to B)
  masterVolume: number;
  headphoneVolume: number;
  cueMix: number; // blend between master and cue
  masterVU: {
    left: number;
    right: number;
  };
  autoSync: boolean;
}

export interface LibraryState {
  tracks: AudioTrack[];
  playlists: Playlist[];
  currentPlaylist: string | null;
  searchQuery: string;
  sortBy: 'title' | 'artist' | 'bpm' | 'duration' | 'dateAdded';
  isExpanded: boolean;
}

export interface Playlist {
  id: string;
  name: string;
  description?: string;
  trackIds: string[];
  createdAt: string;
}

export interface BeatDetectionResult {
  bpm: number;
  beats: number[]; // timestamps of detected beats
  confidence: number;
}

export interface WaveformData {
  peaks: number[];
  length: number;
  sampleRate: number;
}
