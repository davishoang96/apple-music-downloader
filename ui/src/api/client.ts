export interface Track {
  path: string
  artist: string
  artist_id: string
  album: string
  song: string
}

export interface Counter {
  Unavailable: number
  NotSong: number
  Error: number
  Success: number
  Total: number
}

export interface Job {
  id: string
  url: string
  status: 'queued' | 'running' | 'done' | 'error'
  message?: string
  tracks?: Track[]
  counter: Counter
  created_at: string
  updated_at: string
  atmos: boolean
  aac: boolean
  song: boolean
  aac_type?: string
}

export interface ServerStatus {
  total: number
  queued: number
  running: number
  done: number
  error: number
}

export interface DownloadRequest {
  url: string
  atmos?: boolean
  aac?: boolean
  song?: boolean
  aac_type?: string
}

export async function submitDownload(req: DownloadRequest): Promise<{ job_id: string; status: string }> {
  const res = await fetch('/api/download', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || `HTTP ${res.status}`)
  }
  return res.json()
}

export async function fetchJobs(): Promise<Job[]> {
  const res = await fetch('/api/jobs')
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  return Array.isArray(data) ? data : []
}

export async function fetchStatus(): Promise<ServerStatus> {
  const res = await fetch('/api/status')
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

// Config — field names match Go struct (PascalCase, no json tags)
export interface AppConfig {
  Storefront: string
  MediaUserToken: string
  AuthorizationToken: string
  Language: string
  // Lyrics
  SaveLrcFile: boolean
  LrcType: string
  LrcFormat: string
  EmbedLrc: boolean
  // Artwork
  EmbedCover: boolean
  SaveArtistCover: boolean
  CoverSize: string
  CoverFormat: string
  SaveAnimatedArtwork: boolean
  EmbyAnimatedArtwork: boolean
  // Save folders
  AlacSaveFolder: string
  AtmosSaveFolder: string
  AacSaveFolder: string
  MVSaveFolder: string
  // File naming
  AlbumFolderFormat: string
  PlaylistFolderFormat: string
  ArtistFolderFormat: string
  SongFileFormat: string
  LimitMax: number
  ExplicitChoice: string
  CleanChoice: string
  AppleMasterChoice: string
  // Quality
  AacType: string
  AlacMax: number
  AtmosMax: number
  MVAudioType: string
  MVMax: number
  // Advanced / device
  MaxMemoryLimit: number
  DecryptM3u8Port: string
  GetM3u8Port: string
  GetM3u8Mode: string
  GetM3u8FromDevice: boolean
  // Playlist
  UseSongInfoForPlaylist: boolean
  DlAlbumcoverForPlaylist: boolean
  // Conversion
  ConvertAfterDownload: boolean
  ConvertFormat: string
  ConvertKeepOriginal: boolean
  ConvertSkipIfSourceMatch: boolean
  FFmpegPath: string
  ConvertExtraArgs: string
  ConvertWithMetadata: boolean
  ConvertWarnLossyToLossless: boolean
  ConvertSkipLossyToLossless: boolean
  ConvertCheckBadALAC: boolean
  ConvertDeleteBadALAC: boolean
}

export async function fetchConfig(): Promise<AppConfig> {
  const res = await fetch('/api/config')
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

export async function saveConfig(config: AppConfig): Promise<void> {
  const res = await fetch('/api/config', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(config),
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || `HTTP ${res.status}`)
  }
}
