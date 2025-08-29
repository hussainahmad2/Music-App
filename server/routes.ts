import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import multer from "multer";
import { insertTrackSchema, insertPlaylistSchema, insertCuePointSchema } from "@shared/schema";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/mp3', 'audio/x-wav'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only MP3 and WAV files are allowed.'));
    }
  },
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Tracks endpoints
  app.get("/api/tracks", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      const tracks = await storage.getTracks(userId);
      res.json(tracks);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tracks" });
    }
  });

  app.get("/api/tracks/:id", async (req, res) => {
    try {
      const track = await storage.getTrack(req.params.id);
      if (!track) {
        return res.status(404).json({ message: "Track not found" });
      }
      res.json(track);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch track" });
    }
  });

  app.post("/api/tracks", upload.single('audio'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No audio file provided" });
      }

      const { title, artist, album, bpm, key, genre } = req.body;
      const userId = req.body.userId || "default-user";

      // Get file duration using music-metadata (would need to install this package)
      // For now, using placeholder
      const duration = 180; // 3 minutes placeholder

      const trackData = {
        filename: req.file.filename,
        title: title || path.parse(req.file.originalname).name,
        artist: artist || "Unknown Artist",
        album: album || null,
        duration,
        bpm: bpm ? parseFloat(bpm) : null,
        key: key || null,
        genre: genre || null,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
        waveformData: null, // Will be generated later
        userId,
      };

      const validation = insertTrackSchema.safeParse(trackData);
      if (!validation.success) {
        // Clean up uploaded file
        fs.unlinkSync(req.file.path);
        return res.status(400).json({ message: "Invalid track data", errors: validation.error.errors });
      }

      const track = await storage.createTrack({ ...validation.data, userId });
      res.status(201).json(track);
    } catch (error) {
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      res.status(500).json({ message: "Failed to upload track" });
    }
  });

  app.patch("/api/tracks/:id", async (req, res) => {
    try {
      const updates = req.body;
      const track = await storage.updateTrack(req.params.id, updates);
      if (!track) {
        return res.status(404).json({ message: "Track not found" });
      }
      res.json(track);
    } catch (error) {
      res.status(500).json({ message: "Failed to update track" });
    }
  });

  app.delete("/api/tracks/:id", async (req, res) => {
    try {
      const success = await storage.deleteTrack(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Track not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete track" });
    }
  });

  // Playlists endpoints
  app.get("/api/playlists", async (req, res) => {
    try {
      const userId = req.query.userId as string || "default-user";
      const playlists = await storage.getPlaylists(userId);
      res.json(playlists);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch playlists" });
    }
  });

  app.post("/api/playlists", async (req, res) => {
    try {
      const userId = req.body.userId || "default-user";
      const validation = insertPlaylistSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid playlist data", errors: validation.error.errors });
      }

      const playlist = await storage.createPlaylist({ ...validation.data, userId });
      res.status(201).json(playlist);
    } catch (error) {
      res.status(500).json({ message: "Failed to create playlist" });
    }
  });

  app.patch("/api/playlists/:id", async (req, res) => {
    try {
      const updates = req.body;
      const playlist = await storage.updatePlaylist(req.params.id, updates);
      if (!playlist) {
        return res.status(404).json({ message: "Playlist not found" });
      }
      res.json(playlist);
    } catch (error) {
      res.status(500).json({ message: "Failed to update playlist" });
    }
  });

  app.delete("/api/playlists/:id", async (req, res) => {
    try {
      const success = await storage.deletePlaylist(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Playlist not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete playlist" });
    }
  });

  // Cue points endpoints
  app.get("/api/tracks/:trackId/cues", async (req, res) => {
    try {
      const cuePoints = await storage.getCuePoints(req.params.trackId);
      res.json(cuePoints);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch cue points" });
    }
  });

  app.post("/api/cues", async (req, res) => {
    try {
      const validation = insertCuePointSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid cue point data", errors: validation.error.errors });
      }

      const cuePoint = await storage.createCuePoint(validation.data);
      res.status(201).json(cuePoint);
    } catch (error) {
      res.status(500).json({ message: "Failed to create cue point" });
    }
  });

  app.patch("/api/cues/:id", async (req, res) => {
    try {
      const updates = req.body;
      const cuePoint = await storage.updateCuePoint(req.params.id, updates);
      if (!cuePoint) {
        return res.status(404).json({ message: "Cue point not found" });
      }
      res.json(cuePoint);
    } catch (error) {
      res.status(500).json({ message: "Failed to update cue point" });
    }
  });

  app.delete("/api/cues/:id", async (req, res) => {
    try {
      const success = await storage.deleteCuePoint(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Cue point not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete cue point" });
    }
  });

  // Serve audio files
  app.get("/api/audio/:filename", (req, res) => {
    const filename = req.params.filename;
    const filePath = path.join(process.cwd(), 'uploads', filename);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "Audio file not found" });
    }
    
    res.sendFile(filePath);
  });

  const httpServer = createServer(app);
  return httpServer;
}
