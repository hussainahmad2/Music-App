import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Track, Playlist } from '@shared/schema';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

export function useMusicLibrary() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'title' | 'artist' | 'bpm' | 'duration' | 'dateAdded'>('title');
  const [currentPlaylist, setCurrentPlaylist] = useState<string | null>(null);

  // Fetch tracks
  const { data: tracks = [], isLoading: tracksLoading } = useQuery({
    queryKey: ['/api/tracks'],
    select: (data: Track[]) => {
      let filtered = data;

      // Apply search filter
      if (searchQuery) {
        filtered = filtered.filter(
          track =>
            track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            track.artist?.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }

      // Apply sorting
      filtered.sort((a, b) => {
        switch (sortBy) {
          case 'title':
            return a.title.localeCompare(b.title);
          case 'artist':
            return (a.artist || '').localeCompare(b.artist || '');
          case 'bpm':
            return (a.bpm || 0) - (b.bpm || 0);
          case 'duration':
            return a.duration - b.duration;
          case 'dateAdded':
            return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
          default:
            return 0;
        }
      });

      return filtered;
    },
  });

  // Fetch playlists
  const { data: playlists = [], isLoading: playlistsLoading } = useQuery({
    queryKey: ['/api/playlists'],
  });

  // Upload track mutation
  const uploadTrackMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await apiRequest('POST', '/api/tracks', formData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tracks'] });
      toast({
        title: "Track uploaded",
        description: "Your track has been successfully uploaded to the library.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload track. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Create playlist mutation
  const createPlaylistMutation = useMutation({
    mutationFn: async (data: { name: string; description?: string }) => {
      const response = await apiRequest('POST', '/api/playlists', data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/playlists'] });
      toast({
        title: "Playlist created",
        description: "Your new playlist has been created.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Creation failed",
        description: error.message || "Failed to create playlist. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Update playlist mutation
  const updatePlaylistMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Playlist> }) => {
      const response = await apiRequest('PATCH', `/api/playlists/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/playlists'] });
    },
    onError: (error: any) => {
      toast({
        title: "Update failed",
        description: error.message || "Failed to update playlist. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Delete track mutation
  const deleteTrackMutation = useMutation({
    mutationFn: async (trackId: string) => {
      await apiRequest('DELETE', `/api/tracks/${trackId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tracks'] });
      toast({
        title: "Track deleted",
        description: "Track has been removed from your library.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Deletion failed",
        description: error.message || "Failed to delete track. Please try again.",
        variant: "destructive",
      });
    },
  });

  const uploadFiles = (files: FileList) => {
    Array.from(files).forEach(file => {
      const formData = new FormData();
      formData.append('audio', file);
      formData.append('title', file.name.replace(/\.[^/.]+$/, ''));
      uploadTrackMutation.mutate(formData);
    });
  };

  const createPlaylist = (name: string, description?: string) => {
    createPlaylistMutation.mutate({ name, description });
  };

  const addTrackToPlaylist = (playlistId: string, trackId: string) => {
    const playlist = playlists.find(p => p.id === playlistId);
    if (playlist) {
      const trackIds = Array.isArray(playlist.trackIds) ? playlist.trackIds : [];
      if (!trackIds.includes(trackId)) {
        updatePlaylistMutation.mutate({
          id: playlistId,
          data: { trackIds: [...trackIds, trackId] }
        });
      }
    }
  };

  const removeTrackFromPlaylist = (playlistId: string, trackId: string) => {
    const playlist = playlists.find(p => p.id === playlistId);
    if (playlist) {
      const trackIds = Array.isArray(playlist.trackIds) ? playlist.trackIds : [];
      updatePlaylistMutation.mutate({
        id: playlistId,
        data: { trackIds: trackIds.filter(id => id !== trackId) }
      });
    }
  };

  const deleteTrack = (trackId: string) => {
    deleteTrackMutation.mutate(trackId);
  };

  // Get tracks for current playlist
  const currentPlaylistTracks = currentPlaylist
    ? tracks.filter(track => {
        const playlist = playlists.find(p => p.id === currentPlaylist);
        const trackIds = Array.isArray(playlist?.trackIds) ? playlist.trackIds : [];
        return trackIds.includes(track.id);
      })
    : tracks;

  // Library stats
  const libraryStats = {
    totalTracks: tracks.length,
    totalDuration: tracks.reduce((sum, track) => sum + track.duration, 0),
    avgBPM: tracks.length > 0
      ? tracks.reduce((sum, track) => sum + (track.bpm || 0), 0) / tracks.filter(track => track.bpm).length
      : 0,
  };

  return {
    tracks: currentPlaylistTracks,
    allTracks: tracks,
    playlists,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    currentPlaylist,
    setCurrentPlaylist,
    libraryStats,
    uploadFiles,
    createPlaylist,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
    deleteTrack,
    isLoading: tracksLoading || playlistsLoading,
    isUploading: uploadTrackMutation.isPending,
  };
}
