import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { useMusicLibrary } from '@/hooks/use-music-library';
import { AudioTrack } from '@/types/audio';
import { ChevronDown, Plus, List, Search, Upload, Music } from 'lucide-react';

interface MusicLibraryProps {
  isExpanded: boolean;
  onToggleExpanded: (expanded: boolean) => void;
  onLoadTrack: (track: AudioTrack, deckId: 'A' | 'B') => void;
  'data-testid'?: string;
}

export default function MusicLibrary({
  isExpanded,
  onToggleExpanded,
  onLoadTrack,
  'data-testid': testId
}: MusicLibraryProps) {
  const {
    tracks,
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
    isLoading,
    isUploading,
  } = useMusicLibrary();

  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [showCreatePlaylist, setShowCreatePlaylist] = useState(false);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      uploadFiles(files);
    }
    // Reset input
    event.target.value = '';
  };

  const handleCreatePlaylist = () => {
    if (newPlaylistName.trim()) {
      createPlaylist(newPlaylistName.trim());
      setNewPlaylistName('');
      setShowCreatePlaylist(false);
    }
  };

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const formatTotalDuration = (totalSeconds: number): string => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  return (
    <div data-testid={testId}>
      {/* Header */}
      <div className="px-6 py-3 border-b border-border flex items-center justify-between">
        <h3 className="text-lg font-semibold">MUSIC LIBRARY</h3>
        <div className="flex items-center space-x-4">
          <label htmlFor="file-upload">
            <Button
              variant="default"
              size="sm"
              className="cursor-pointer"
              disabled={isUploading}
              data-testid="import-music-button"
              asChild
            >
              <span>
                <Upload className="w-4 h-4 mr-2" />
                {isUploading ? 'Uploading...' : 'Import Music'}
              </span>
            </Button>
          </label>
          <input
            id="file-upload"
            type="file"
            accept="audio/*"
            multiple
            onChange={handleFileUpload}
            className="hidden"
            data-testid="file-upload-input"
          />
          
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowCreatePlaylist(true)}
            data-testid="new-playlist-button"
          >
            <List className="w-4 h-4 mr-2" />
            New Playlist
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onToggleExpanded(!isExpanded)}
            data-testid="toggle-library-button"
          >
            <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
          </Button>
        </div>
      </div>

      {/* Library Content */}
      {isExpanded && (
        <div className="p-6">
          <div className="grid grid-cols-12 gap-6">
            {/* Library browser */}
            <div className="col-span-8">
              {/* Search and filters */}
              <div className="flex items-center space-x-4 mb-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    type="text"
                    placeholder="Search tracks..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="search-input"
                  />
                </div>
                <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                  <SelectTrigger className="w-48" data-testid="sort-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="title">Sort by Title</SelectItem>
                    <SelectItem value="artist">Sort by Artist</SelectItem>
                    <SelectItem value="bpm">Sort by BPM</SelectItem>
                    <SelectItem value="duration">Sort by Duration</SelectItem>
                    <SelectItem value="dateAdded">Sort by Date Added</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Track list header */}
              <div className="grid grid-cols-12 gap-4 px-4 py-2 bg-muted rounded-sm text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                <div className="col-span-1">#</div>
                <div className="col-span-4">Title</div>
                <div className="col-span-3">Artist</div>
                <div className="col-span-1">BPM</div>
                <div className="col-span-2">Duration</div>
                <div className="col-span-1">Actions</div>
              </div>

              {/* Track list */}
              <div className="space-y-1 mt-2 max-h-64 overflow-y-auto">
                {isLoading ? (
                  <div className="text-center py-8 text-muted-foreground">
                    Loading tracks...
                  </div>
                ) : tracks.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No tracks found. Import some music to get started.
                  </div>
                ) : (
                  tracks.map((track, index) => (
                    <div
                      key={track.id}
                      className="library-item grid grid-cols-12 gap-4 px-4 py-3 hover:bg-muted rounded-sm cursor-pointer"
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('application/json', JSON.stringify(track));
                        e.dataTransfer.effectAllowed = 'copy';
                      }}
                      data-testid={`track-item-${index}`}
                    >
                      <div className="col-span-1 text-muted-foreground text-sm">
                        {index + 1}
                      </div>
                      <div className="col-span-4">
                        <div className="font-medium" data-testid={`track-title-${index}`}>
                          {track.title}
                        </div>
                      </div>
                      <div className="col-span-3 text-muted-foreground" data-testid={`track-artist-${index}`}>
                        {track.artist || 'Unknown'}
                      </div>
                      <div className="col-span-1 font-mono text-sm">
                        {track.bpm?.toFixed(1) || '---'}
                      </div>
                      <div className="col-span-2 text-sm text-muted-foreground">
                        {formatDuration(track.duration)}
                      </div>
                      <div className="col-span-1">
                        <div className="flex space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-deck-a hover:text-deck-a/80 p-1 h-auto"
                            onClick={() => onLoadTrack(track, 'A')}
                            title="Load to Deck A"
                            data-testid={`load-to-deck-a-${index}`}
                          >
                            <i className="fas fa-angle-left"></i>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-deck-b hover:text-deck-b/80 p-1 h-auto"
                            onClick={() => onLoadTrack(track, 'B')}
                            title="Load to Deck B"
                            data-testid={`load-to-deck-b-${index}`}
                          >
                            <i className="fas fa-angle-right"></i>
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Playlist panel */}
            <div className="col-span-4">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold">PLAYLISTS</h4>
                {showCreatePlaylist && (
                  <div className="flex space-x-2">
                    <Input
                      placeholder="Playlist name"
                      value={newPlaylistName}
                      onChange={(e) => setNewPlaylistName(e.target.value)}
                      className="w-32 h-8"
                      data-testid="new-playlist-name-input"
                    />
                    <Button
                      size="sm"
                      onClick={handleCreatePlaylist}
                      data-testid="create-playlist-confirm-button"
                    >
                      Add
                    </Button>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                {/* All tracks option */}
                <Card
                  className={`p-3 cursor-pointer transition-colors ${
                    !currentPlaylist ? 'bg-primary/10 border-primary' : 'hover:bg-muted/80'
                  }`}
                  onClick={() => setCurrentPlaylist(null)}
                  data-testid="all-tracks-playlist"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">All Tracks</div>
                      <div className="text-sm text-muted-foreground">
                        {libraryStats.totalTracks} tracks
                      </div>
                    </div>
                    <Music className="w-4 h-4 text-muted-foreground" />
                  </div>
                </Card>

                {/* User playlists */}
                {playlists.map((playlist) => (
                  <Card
                    key={playlist.id}
                    className={`p-3 cursor-pointer transition-colors ${
                      currentPlaylist === playlist.id ? 'bg-primary/10 border-primary' : 'hover:bg-muted/80'
                    }`}
                    onClick={() => setCurrentPlaylist(playlist.id)}
                    data-testid={`playlist-${playlist.id}`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">{playlist.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {Array.isArray(playlist.trackIds) ? playlist.trackIds.length : 0} tracks
                        </div>
                      </div>
                      <Music className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </Card>
                ))}
              </div>

              {/* Library stats */}
              <Card className="mt-6 p-4">
                <h5 className="font-semibold mb-2">Library Stats</h5>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Tracks:</span>
                    <span data-testid="total-tracks-stat">{libraryStats.totalTracks}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Duration:</span>
                    <span data-testid="total-duration-stat">
                      {formatTotalDuration(libraryStats.totalDuration)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Avg BPM:</span>
                    <span data-testid="avg-bpm-stat">
                      {libraryStats.avgBPM > 0 ? libraryStats.avgBPM.toFixed(1) : '---'}
                    </span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
