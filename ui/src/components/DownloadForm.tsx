import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { submitDownload } from '@/api/client'
import { Download, Loader2 } from 'lucide-react'

type Format = 'alac' | 'aac' | 'atmos'

interface Props {
  onSubmitted: () => void
}

export function DownloadForm({ onSubmitted }: Props) {
  const [url, setUrl] = useState('')
  const [format, setFormat] = useState<Format>('alac')
  const [aacType, setAacType] = useState('aac-lc')
  const [singleSong, setSingleSong] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!url.trim()) return
    setSubmitting(true)
    setError(null)
    try {
      await submitDownload({
        url: url.trim(),
        atmos: format === 'atmos',
        aac: format === 'aac',
        song: singleSong,
        aac_type: format === 'aac' ? aacType : undefined,
      })
      setUrl('')
      onSubmitted()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setSubmitting(false)
    }
  }

  const formats: { value: Format; label: string; desc: string }[] = [
    { value: 'alac', label: 'ALAC', desc: 'Lossless' },
    { value: 'aac', label: 'AAC', desc: 'High quality' },
    { value: 'atmos', label: 'Atmos', desc: 'Dolby' },
  ]

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-base font-semibold">New Download</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="url">Apple Music URL</Label>
            <Input
              id="url"
              placeholder="https://music.apple.com/us/album/..."
              value={url}
              onChange={e => setUrl(e.target.value)}
              disabled={submitting}
            />
          </div>

          <div className="space-y-2">
            <Label>Format</Label>
            <div className="flex gap-2">
              {formats.map(f => (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setFormat(f.value)}
                  className={cn(
                    'flex-1 rounded-md border px-3 py-2 text-sm font-medium transition-colors text-left',
                    format === f.value
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-input bg-background hover:bg-accent text-foreground'
                  )}
                >
                  <div>{f.label}</div>
                  <div className={cn('text-xs', format === f.value ? 'text-primary-foreground/70' : 'text-muted-foreground')}>
                    {f.desc}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {format === 'aac' && (
            <div className="space-y-2">
              <Label htmlFor="aac-type">AAC Type</Label>
              <select
                id="aac-type"
                value={aacType}
                onChange={e => setAacType(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="aac-lc">AAC-LC (256 kbps)</option>
                <option value="aac">AAC</option>
                <option value="aac-binaural">AAC Binaural</option>
                <option value="aac-downmix">AAC Downmix</option>
              </select>
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="single-song"
              checked={singleSong}
              onChange={e => setSingleSong(e.target.checked)}
              className="h-4 w-4 rounded border-input accent-primary"
            />
            <Label htmlFor="single-song" className="cursor-pointer font-normal">
              Single song only
            </Label>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button type="submit" disabled={submitting || !url.trim()} className="w-full">
            {submitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Download
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
