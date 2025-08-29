import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const tracks = pgTable("tracks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  filename: text("filename").notNull(),
  title: text("title").notNull(),
  artist: text("artist"),
  album: text("album"),
  duration: real("duration").notNull(), // in seconds
  bpm: real("bpm"),
  key: text("key"),
  genre: text("genre"),
  fileSize: integer("file_size").notNull(),
  mimeType: text("mime_type").notNull(),
  waveformData: jsonb("waveform_data"), // JSON array of waveform points
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const playlists = pgTable("playlists", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  name: text("name").notNull(),
  description: text("description"),
  trackIds: jsonb("track_ids").notNull().default([]), // JSON array of track IDs
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const cuePoints = pgTable("cue_points", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  trackId: varchar("track_id").references(() => tracks.id),
  position: real("position").notNull(), // in seconds
  label: text("label"),
  color: text("color").default("#ff6b35"),
  type: text("type").notNull().default("cue"), // 'cue', 'loop_in', 'loop_out'
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertTrackSchema = createInsertSchema(tracks).omit({
  id: true,
  userId: true,
  createdAt: true,
});

export const insertPlaylistSchema = createInsertSchema(playlists).omit({
  id: true,
  userId: true,
  createdAt: true,
});

export const insertCuePointSchema = createInsertSchema(cuePoints).omit({
  id: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertTrack = z.infer<typeof insertTrackSchema>;
export type Track = typeof tracks.$inferSelect;
export type InsertPlaylist = z.infer<typeof insertPlaylistSchema>;
export type Playlist = typeof playlists.$inferSelect;
export type InsertCuePoint = z.infer<typeof insertCuePointSchema>;
export type CuePoint = typeof cuePoints.$inferSelect;
