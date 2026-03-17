import { useEffect, useState } from 'react'
import { fetchConfig, saveConfig, type AppConfig } from '@/api/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Save, Loader2, CheckCircle2, AlertCircle } from 'lucide-react'

// ── Field schema ──────────────────────────────────────────────────────────────

type FieldType = 'text' | 'password' | 'number' | 'bool' | 'select'

interface FieldDef {
  key: keyof AppConfig
  label: string
  type: FieldType
  options?: string[]
  hint?: string
  placeholder?: string
}

interface Section {
  title: string
  fields: FieldDef[]
}

const SECTIONS: Section[] = [
  {
    title: 'Authentication',
    fields: [
      {
        key: 'MediaUserToken',
        label: 'Media User Token',
        type: 'password',
        hint: 'From music.apple.com cookies. Required for AAC-LC, MV, and lyrics.',
        placeholder: 'your-media-user-token',
      },
      {
        key: 'AuthorizationToken',
        label: 'Authorization Token',
        type: 'password',
        hint: 'Auto-fetched on startup. Override only if auto-fetch fails.',
        placeholder: 'your-authorization-token',
      },
    ],
  },
  {
    title: 'General',
    fields: [
      {
        key: 'Storefront',
        label: 'Storefront',
        type: 'text',
        hint: '2-letter country code matching your Apple Music account (us, jp, ca…)',
        placeholder: 'us',
      },
      {
        key: 'Language',
        label: 'Language',
        type: 'text',
        hint: 'API response language. Leave blank for default.',
        placeholder: 'en-US',
      },
    ],
  },
  {
    title: 'Save Folders',
    fields: [
      { key: 'AlacSaveFolder', label: 'ALAC Folder', type: 'text', placeholder: 'AM-DL downloads' },
      { key: 'AtmosSaveFolder', label: 'Atmos Folder', type: 'text', placeholder: 'AM-DL-Atmos downloads' },
      { key: 'AacSaveFolder', label: 'AAC Folder', type: 'text', placeholder: 'AM-DL-AAC downloads' },
      { key: 'MVSaveFolder', label: 'MV Folder', type: 'text', placeholder: 'AM-DL-MV downloads' },
    ],
  },
  {
    title: 'Quality',
    fields: [
      {
        key: 'AlacMax',
        label: 'ALAC Max Sample Rate',
        type: 'select',
        options: ['192000', '96000', '48000', '44100'],
      },
      {
        key: 'AtmosMax',
        label: 'Atmos Max Bitrate',
        type: 'select',
        options: ['2768', '2448'],
      },
      {
        key: 'AacType',
        label: 'AAC Type',
        type: 'select',
        options: ['aac-lc', 'aac', 'aac-binaural', 'aac-downmix'],
      },
      {
        key: 'MVAudioType',
        label: 'MV Audio Type',
        type: 'select',
        options: ['atmos', 'ac3', 'aac'],
      },
      {
        key: 'MVMax',
        label: 'MV Max Resolution',
        type: 'select',
        options: ['2160', '1080', '720'],
      },
      {
        key: 'GetM3u8Mode',
        label: 'M3U8 Fetch Mode',
        type: 'select',
        options: ['hires', 'all'],
        hint: '"hires" only fetches device M3U8 for hi-res tracks; "all" always fetches.',
      },
    ],
  },
  {
    title: 'File Naming',
    fields: [
      {
        key: 'AlbumFolderFormat',
        label: 'Album Folder Format',
        type: 'text',
        hint: 'Tokens: {AlbumId} {AlbumName} {ArtistName} {ReleaseDate} {ReleaseYear} {UPC} {Quality} {Codec} {Tag}',
        placeholder: '{AlbumName}',
      },
      {
        key: 'PlaylistFolderFormat',
        label: 'Playlist Folder Format',
        type: 'text',
        hint: 'Tokens: {PlaylistId} {PlaylistName} {ArtistName} {Quality} {Codec} {Tag}',
        placeholder: '{PlaylistName}',
      },
      {
        key: 'ArtistFolderFormat',
        label: 'Artist Folder Format',
        type: 'text',
        hint: 'Tokens: {ArtistId} {ArtistName} {UrlArtistName}. Leave blank to skip artist folder.',
        placeholder: '{UrlArtistName}',
      },
      {
        key: 'SongFileFormat',
        label: 'Song File Format',
        type: 'text',
        hint: 'Tokens: {SongId} {SongNumer} {SongName} {DiscNumber} {TrackNumber} {Quality} {Codec} {Tag}',
        placeholder: '{SongNumer}. {SongName}',
      },
      {
        key: 'LimitMax',
        label: 'Name Length Limit',
        type: 'number',
        hint: 'Max characters for artist/album/song names in file paths.',
      },
      { key: 'ExplicitChoice', label: 'Explicit Tag', type: 'text', placeholder: '[E]' },
      { key: 'CleanChoice', label: 'Clean Tag', type: 'text', placeholder: '[C]' },
      { key: 'AppleMasterChoice', label: 'Apple Digital Master Tag', type: 'text', placeholder: '[M]' },
    ],
  },
  {
    title: 'Artwork',
    fields: [
      { key: 'EmbedCover', label: 'Embed Cover', type: 'bool' },
      { key: 'SaveArtistCover', label: 'Save Artist Cover', type: 'bool' },
      {
        key: 'CoverSize',
        label: 'Cover Size',
        type: 'text',
        placeholder: '5000x5000',
        hint: 'e.g. 5000x5000, 3000x3000',
      },
      {
        key: 'CoverFormat',
        label: 'Cover Format',
        type: 'select',
        options: ['jpg', 'png', 'original'],
      },
      { key: 'SaveAnimatedArtwork', label: 'Save Animated Artwork', type: 'bool', hint: 'Requires ffmpeg.' },
      { key: 'EmbyAnimatedArtwork', label: 'Emby Animated Artwork (GIF)', type: 'bool', hint: 'Requires ffmpeg.' },
    ],
  },
  {
    title: 'Lyrics',
    fields: [
      { key: 'EmbedLrc', label: 'Embed Lyrics', type: 'bool' },
      { key: 'SaveLrcFile', label: 'Save Lyrics File', type: 'bool' },
      {
        key: 'LrcType',
        label: 'Lyrics Type',
        type: 'select',
        options: ['lyrics', 'syllable-lyrics'],
      },
      {
        key: 'LrcFormat',
        label: 'Lyrics Format',
        type: 'select',
        options: ['lrc', 'ttml'],
      },
    ],
  },
  {
    title: 'Playlist',
    fields: [
      {
        key: 'UseSongInfoForPlaylist',
        label: 'Use Song Info for Playlist',
        type: 'bool',
        hint: 'Use original album metadata (track number, disc, album name) instead of playlist position.',
      },
      {
        key: 'DlAlbumcoverForPlaylist',
        label: 'Download Album Cover per Track',
        type: 'bool',
        hint: 'Download each track\'s album cover when saving a playlist.',
      },
    ],
  },
  {
    title: 'Advanced',
    fields: [
      { key: 'MaxMemoryLimit', label: 'Max Memory Limit (MB)', type: 'number' },
      { key: 'DecryptM3u8Port', label: 'Decrypt M3U8 Port', type: 'text', placeholder: '127.0.0.1:10020' },
      { key: 'GetM3u8Port', label: 'Get M3U8 Port', type: 'text', placeholder: '127.0.0.1:20020' },
      { key: 'GetM3u8FromDevice', label: 'Get M3U8 from Device', type: 'bool' },
    ],
  },
  {
    title: 'Conversion',
    fields: [
      { key: 'ConvertAfterDownload', label: 'Convert After Download', type: 'bool', hint: 'Requires ffmpeg.' },
      {
        key: 'ConvertFormat',
        label: 'Convert Format',
        type: 'select',
        options: ['flac', 'mp3', 'opus', 'wav', 'copy'],
      },
      { key: 'ConvertKeepOriginal', label: 'Keep Original After Conversion', type: 'bool' },
      { key: 'ConvertSkipIfSourceMatch', label: 'Skip if Already in Target Format', type: 'bool' },
      { key: 'ConvertWithMetadata', label: 'Preserve Metadata in Converted File', type: 'bool' },
      { key: 'ConvertWarnLossyToLossless', label: 'Warn on Lossy → Lossless', type: 'bool' },
      { key: 'ConvertSkipLossyToLossless', label: 'Skip Lossy → Lossless', type: 'bool' },
      { key: 'ConvertCheckBadALAC', label: 'Check for Damaged ALAC', type: 'bool' },
      { key: 'ConvertDeleteBadALAC', label: 'Delete Damaged ALAC', type: 'bool' },
      { key: 'FFmpegPath', label: 'ffmpeg Path', type: 'text', placeholder: 'ffmpeg' },
      { key: 'ConvertExtraArgs', label: 'Extra ffmpeg Args', type: 'text', placeholder: '' },
    ],
  },
]

// ── Component ─────────────────────────────────────────────────────────────────

type SaveState = 'idle' | 'saving' | 'saved' | 'error'

export function ConfigEditor() {
  const [config, setConfig] = useState<AppConfig | null>(null)
  const [loading, setLoading] = useState(true)
  const [saveState, setSaveState] = useState<SaveState>('idle')
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    fetchConfig()
      .then(setConfig)
      .catch(() => setSaveError('Failed to load config'))
      .finally(() => setLoading(false))
  }, [])

  const update = <K extends keyof AppConfig>(key: K, value: AppConfig[K]) =>
    setConfig(prev => (prev ? { ...prev, [key]: value } : prev))

  const handleSave = async () => {
    if (!config) return
    setSaveState('saving')
    setSaveError('')
    try {
      await saveConfig(config)
      setSaveState('saved')
      setTimeout(() => setSaveState('idle'), 2500)
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Save failed')
      setSaveState('error')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground text-sm">
        <Loader2 className="h-4 w-4 animate-spin mr-2" />
        Loading config…
      </div>
    )
  }

  if (!config) {
    return (
      <div className="flex items-center justify-center py-20 text-destructive text-sm gap-2">
        <AlertCircle className="h-4 w-4" />
        {saveError || 'Could not load config.yaml'}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {SECTIONS.map(section => (
        <Card key={section.title}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              {section.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
            {section.fields.map(field => (
              <FieldRow
                key={field.key as string}
                field={field}
                value={config[field.key]}
                onChange={v => update(field.key, v as AppConfig[typeof field.key])}
              />
            ))}
          </CardContent>
        </Card>
      ))}

      {/* Sticky save bar */}
      <div className="sticky bottom-0 border-t bg-card/90 backdrop-blur px-0 py-4 flex items-center justify-between gap-4">
        {saveState === 'error' && (
          <p className="text-sm text-destructive flex items-center gap-1.5">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {saveError}
          </p>
        )}
        {saveState === 'saved' && (
          <p className="text-sm text-green-500 flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Saved successfully
          </p>
        )}
        {(saveState === 'idle') && <span />}

        <Button onClick={handleSave} disabled={saveState === 'saving'} className="ml-auto">
          {saveState === 'saving' ? (
            <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving…</>
          ) : (
            <><Save className="mr-2 h-4 w-4" />Save Config</>
          )}
        </Button>
      </div>
    </div>
  )
}

// ── Field row ─────────────────────────────────────────────────────────────────

function FieldRow({
  field,
  value,
  onChange,
}: {
  field: FieldDef
  value: AppConfig[keyof AppConfig]
  onChange: (v: string | number | boolean) => void
}) {
  if (field.type === 'bool') {
    return (
      <div className={cn('flex items-start gap-3', field.hint ? 'sm:col-span-2' : '')}>
        <input
          type="checkbox"
          id={field.key as string}
          checked={value as boolean}
          onChange={e => onChange(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-input accent-primary shrink-0"
        />
        <div>
          <Label htmlFor={field.key as string} className="cursor-pointer leading-snug">
            {field.label}
          </Label>
          {field.hint && <p className="text-xs text-muted-foreground mt-0.5">{field.hint}</p>}
        </div>
      </div>
    )
  }

  const isWide = field.hint && field.hint.length > 60

  return (
    <div className={cn('space-y-1.5', isWide ? 'sm:col-span-2' : '')}>
      <Label htmlFor={field.key as string}>{field.label}</Label>
      {field.type === 'select' ? (
        <select
          id={field.key as string}
          value={String(value)}
          onChange={e => {
            const raw = e.target.value
            onChange(field.type === 'number' ? Number(raw) : raw)
          }}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {field.options!.map(opt => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      ) : (
        <Input
          id={field.key as string}
          type={field.type === 'password' ? 'password' : field.type === 'number' ? 'number' : 'text'}
          value={value as string | number}
          placeholder={field.placeholder}
          onChange={e => {
            const raw = e.target.value
            onChange(field.type === 'number' ? Number(raw) : raw)
          }}
        />
      )}
      {field.hint && <p className="text-xs text-muted-foreground">{field.hint}</p>}
    </div>
  )
}
