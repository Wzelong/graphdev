"use client"

import { useEffect, useState } from "react"

interface SnapshotInfo {
  id: string
  commit_sha: string
  commit_message: string
  commit_time: string
  unit_count: number
  edge_count: number
}

interface SnapshotBarProps {
  repoId: string
  snapshotId?: string | null
}

function relativeTime(iso: string): string {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime())
  const s = Math.floor(diff / 1000)
  if (s < 10) return "just now"
  if (s < 60) return `${s}s ago`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  return `${d}d ago`
}

export function SnapshotBar({ repoId, snapshotId }: SnapshotBarProps) {
  const [snap, setSnap] = useState<SnapshotInfo | null>(null)

  useEffect(() => {
    fetch(`/api/repos/${repoId}/snapshots`)
      .then((r) => (r.ok ? r.json() : []))
      .then((snapshots: SnapshotInfo[]) => {
        if (snapshots.length === 0) return
        const target = snapshotId
          ? snapshots.find((s) => s.id === snapshotId)
          : snapshots[snapshots.length - 1]
        setSnap(target ?? snapshots[snapshots.length - 1])
      })
      .catch(() => {})
  }, [repoId, snapshotId])

  return (
    <div className="shrink-0 flex items-center gap-2.5 px-3 border-b border-border h-[32px]">
      {!snap ? null : (<>

      <span className="font-mono text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded shrink-0">
        {snap.commit_sha.slice(0, 7)}
      </span>
      <span className="text-[12px] text-foreground/80 truncate">
        {snap.commit_message}
      </span>
      <span className="text-[11px] text-muted-foreground/50 shrink-0 ml-auto">
        {relativeTime(snap.commit_time)}
      </span>
      </>)}
    </div>
  )
}
