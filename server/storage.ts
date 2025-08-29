import { type User, type InsertUser, type Track, type InsertTrack, type Playlist, type InsertPlaylist, type CuePoint, type InsertCuePoint } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Tracks
  getTracks(userId?: string): Promise<Track[]>;
  getTrack(id: string): Promise<Track | undefined>;
  createTrack(track: InsertTrack & { userId: string }): Promise<Track>;
  updateTrack(id: string, updates: Partial<Track>): Promise<Track | undefined>;
  deleteTrack(id: string): Promise<boolean>;
  
  // Playlists
  getPlaylists(userId: string): Promise<Playlist[]>;
  getPlaylist(id: string): Promise<Playlist | undefined>;
  createPlaylist(playlist: InsertPlaylist & { userId: string }): Promise<Playlist>;
  updatePlaylist(id: string, updates: Partial<Playlist>): Promise<Playlist | undefined>;
  deletePlaylist(id: string): Promise<boolean>;
  
  // Cue Points
  getCuePoints(trackId: string): Promise<CuePoint[]>;
  createCuePoint(cuePoint: InsertCuePoint): Promise<CuePoint>;
  updateCuePoint(id: string, updates: Partial<CuePoint>): Promise<CuePoint | undefined>;
  deleteCuePoint(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private tracks: Map<string, Track>;
  private playlists: Map<string, Playlist>;
  private cuePoints: Map<string, CuePoint>;

  constructor() {
    this.users = new Map();
    this.tracks = new Map();
    this.playlists = new Map();
    this.cuePoints = new Map();
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Tracks
  async getTracks(userId?: string): Promise<Track[]> {
    const allTracks = Array.from(this.tracks.values());
    return userId ? allTracks.filter(track => track.userId === userId) : allTracks;
  }

  async getTrack(id: string): Promise<Track | undefined> {
    return this.tracks.get(id);
  }

  async createTrack(trackData: InsertTrack & { userId: string }): Promise<Track> {
    const id = randomUUID();
    const track: Track = {
      ...trackData,
      id,
      createdAt: new Date().toISOString(),
    };
    this.tracks.set(id, track);
    return track;
  }

  async updateTrack(id: string, updates: Partial<Track>): Promise<Track | undefined> {
    const track = this.tracks.get(id);
    if (!track) return undefined;
    
    const updatedTrack = { ...track, ...updates };
    this.tracks.set(id, updatedTrack);
    return updatedTrack;
  }

  async deleteTrack(id: string): Promise<boolean> {
    return this.tracks.delete(id);
  }

  // Playlists
  async getPlaylists(userId: string): Promise<Playlist[]> {
    return Array.from(this.playlists.values()).filter(playlist => playlist.userId === userId);
  }

  async getPlaylist(id: string): Promise<Playlist | undefined> {
    return this.playlists.get(id);
  }

  async createPlaylist(playlistData: InsertPlaylist & { userId: string }): Promise<Playlist> {
    const id = randomUUID();
    const playlist: Playlist = {
      ...playlistData,
      id,
      createdAt: new Date().toISOString(),
    };
    this.playlists.set(id, playlist);
    return playlist;
  }

  async updatePlaylist(id: string, updates: Partial<Playlist>): Promise<Playlist | undefined> {
    const playlist = this.playlists.get(id);
    if (!playlist) return undefined;
    
    const updatedPlaylist = { ...playlist, ...updates };
    this.playlists.set(id, updatedPlaylist);
    return updatedPlaylist;
  }

  async deletePlaylist(id: string): Promise<boolean> {
    return this.playlists.delete(id);
  }

  // Cue Points
  async getCuePoints(trackId: string): Promise<CuePoint[]> {
    return Array.from(this.cuePoints.values()).filter(cue => cue.trackId === trackId);
  }

  async createCuePoint(cuePointData: InsertCuePoint): Promise<CuePoint> {
    const id = randomUUID();
    const cuePoint: CuePoint = { ...cuePointData, id };
    this.cuePoints.set(id, cuePoint);
    return cuePoint;
  }

  async updateCuePoint(id: string, updates: Partial<CuePoint>): Promise<CuePoint | undefined> {
    const cuePoint = this.cuePoints.get(id);
    if (!cuePoint) return undefined;
    
    const updatedCuePoint = { ...cuePoint, ...updates };
    this.cuePoints.set(id, updatedCuePoint);
    return updatedCuePoint;
  }

  async deleteCuePoint(id: string): Promise<boolean> {
    return this.cuePoints.delete(id);
  }
}

export const storage = new MemStorage();
