import { useEffect, useState, useCallback } from 'react'
import { DownloadForm } from '@/components/DownloadForm'
import { JobsTable } from '@/components/JobsTable'
import { ConfigEditor } from '@/components/ConfigEditor'
import { fetchJobs, fetchStatus, type Job, type ServerStatus } from '@/api/client'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { Music2, Download, Settings } from 'lucide-react'

type Tab = 'download' | 'config'

export default function App() {
  const [tab, setTab] = useState<Tab>('download')
  const [jobs, setJobs] = useState<Job[]>([])
  const [status, setStatus] = useState<ServerStatus | null>(null)
  const [connected, setConnected] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const [j, s] = await Promise.all([fetchJobs(), fetchStatus()])
      setJobs(j)
      setStatus(s)
      setConnected(true)
    } catch {
      setConnected(false)
    }
  }, [])

  useEffect(() => {
    refresh()
    const id = setInterval(refresh, 3000)
    return () => clearInterval(id)
  }, [refresh])

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'download', label: 'Download', icon: <Download className="h-4 w-4" /> },
    { id: 'config', label: 'Config', icon: <Settings className="h-4 w-4" /> },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b bg-card/80 backdrop-blur px-6 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Music2 className="h-5 w-5" />
            <span className="font-semibold">Apple Music Downloader</span>
          </div>
          <div className="flex items-center gap-3">
            {status && tab === 'download' && (
              <div className="hidden sm:flex items-center gap-3 text-xs text-muted-foreground">
                {status.queued > 0 && <span>{status.queued} queued</span>}
                {status.running > 0 && (
                  <span className="text-primary font-medium animate-pulse">{status.running} running</span>
                )}
                {status.done > 0 && <span>{status.done} done</span>}
                {status.error > 0 && <span className="text-destructive">{status.error} error</span>}
              </div>
            )}
            <Badge variant={connected ? 'outline' : 'destructive'} className="text-xs gap-1.5">
              <span className={`h-1.5 w-1.5 rounded-full ${connected ? 'bg-green-500' : 'bg-destructive-foreground'}`} />
              {connected ? 'Connected' : 'Offline'}
            </Badge>
          </div>
        </div>
      </header>

      {/* Tab bar */}
      <div className="border-b bg-card/50">
        <div className="max-w-4xl mx-auto px-6 flex gap-0">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                'flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors',
                tab === t.id
                  ? 'border-primary text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
              )}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        {tab === 'download' && (
          <>
            <DownloadForm onSubmitted={refresh} />
            <JobsTable jobs={jobs} />
          </>
        )}
        {tab === 'config' && <ConfigEditor />}
      </main>
    </div>
  )
}
