import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { type Job } from '@/api/client'
import { ChevronDown, ChevronRight, Music } from 'lucide-react'

interface Props {
  jobs: Job[]
}

function statusVariant(status: Job['status']): 'default' | 'secondary' | 'destructive' | 'outline' {
  switch (status) {
    case 'queued': return 'secondary'
    case 'running': return 'default'
    case 'done': return 'outline'
    case 'error': return 'destructive'
  }
}

function formatTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const s = Math.floor(diff / 1000)
  if (s < 60) return `${s}s ago`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ago`
  return `${Math.floor(m / 60)}h ago`
}

function truncateUrl(url: string): string {
  try {
    const u = new URL(url)
    const parts = u.pathname.split('/').filter(Boolean)
    return '/' + parts.slice(-2).join('/')
  } catch {
    return url.slice(0, 40)
  }
}

function formatLabel(job: Job): string {
  if (job.atmos) return 'Atmos'
  if (job.aac) return `AAC${job.aac_type ? ` · ${job.aac_type}` : ''}`
  return 'ALAC'
}

export function JobsTable({ jobs }: Props) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  const toggle = (id: string) => {
    setExpanded(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const sorted = [...jobs].reverse()

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-base font-semibold">
          Jobs{jobs.length > 0 && <span className="text-muted-foreground font-normal ml-1">({jobs.length})</span>}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {sorted.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-10">
            No jobs yet — submit a download above.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-8 pl-4"></TableHead>
                <TableHead>URL</TableHead>
                <TableHead>Format</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Progress</TableHead>
                <TableHead className="text-right pr-4">Age</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.map(job => (
                <React.Fragment key={job.id}>
                  <TableRow className="cursor-pointer" onClick={() => toggle(job.id)}>
                    <TableCell className="pl-4 pr-0">
                      {expanded.has(job.id)
                        ? <ChevronDown className="h-4 w-4 text-muted-foreground" />
                        : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                    </TableCell>
                    <TableCell className="font-mono text-xs max-w-[180px] truncate" title={job.url}>
                      {truncateUrl(job.url)}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {formatLabel(job)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(job.status)}>
                        {job.status === 'running' && <span className="mr-1 animate-pulse">●</span>}
                        {job.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-sm tabular-nums">
                      {job.counter?.Success ?? 0}/{job.counter?.Total ?? 0}
                    </TableCell>
                    <TableCell className="text-right text-xs text-muted-foreground pr-4">
                      {formatTime(job.created_at)}
                    </TableCell>
                  </TableRow>
                  {expanded.has(job.id) && (
                    <TableRow>
                      <TableCell colSpan={6} className="bg-muted/20 px-8 py-3">
                        {job.message && (
                          <p className="text-xs text-destructive mb-2 font-mono">{job.message}</p>
                        )}
                        {job.tracks && job.tracks.length > 0 ? (
                          <div className="space-y-1.5">
                            {job.tracks.map((track, i) => (
                              <div key={i} className="flex items-center gap-2 text-xs">
                                <Music className="h-3 w-3 text-muted-foreground shrink-0" />
                                <span className="text-muted-foreground truncate max-w-[120px]">{track.artist}</span>
                                <span className="text-muted-foreground">–</span>
                                <span className="truncate">{track.song}</span>
                                <span className="text-muted-foreground ml-auto truncate max-w-[120px]">{track.album}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-muted-foreground">No tracks recorded yet.</p>
                        )}
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
