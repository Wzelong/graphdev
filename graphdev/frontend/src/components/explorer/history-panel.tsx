"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { cn } from "@/lib/utils"

interface SnapshotSummary {
  id: string
  commit_sha: string
  commit_message: string
  commit_time: string
  branch_name: string | null
  unit_count: number
  edge_count: number
  units_added: number
  units_modified: number
  units_removed: number
}

interface HistoryPanelProps {
  repoId: string
  activeSnapshotId: string | null
  onSelect: (snapshotId: string) => void
}

const CARD_W = 112
const CARD_H = 64
const ROW_GAP = 16
const ROW_STRIDE = CARD_H + ROW_GAP
const GRAPH_SIDE_PAD = 14
const GRAPH_TOP_PAD = 12
const REVEAL_TOTAL_MS = 520
const REVEAL_ITEM_MS = 260

function relativeTime(iso: string): string {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime())
  const s = Math.floor(diff / 1000)
  if (s < 10) return "just now"
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h`
  const d = Math.floor(h / 24)
  return `${d}d`
}

function revealDelay(row: number, totalRows: number): number {
  if (totalRows <= 1) return 0
  const budget = Math.max(0, REVEAL_TOTAL_MS - REVEAL_ITEM_MS)
  return Math.round((row / (totalRows - 1)) * budget)
}

function DeltaBadges({ snap }: { snap: SnapshotSummary }) {
  const { units_added, units_modified, units_removed } = snap
  if (units_added === 0 && units_modified === 0 && units_removed === 0) {
    return <span className="text-muted-foreground/70">initial</span>
  }
  return (
    <span className="flex items-center gap-1">
      {units_added > 0 && (
        <span className="rounded-sm bg-emerald-500/10 px-1 font-semibold text-emerald-700 dark:text-emerald-300">
          +{units_added}
        </span>
      )}
      {units_modified > 0 && (
        <span className="rounded-sm bg-indigo-500/12 px-1 font-semibold text-indigo-700 dark:text-indigo-300">
          ~{units_modified}
        </span>
      )}
      {units_removed > 0 && (
        <span className="rounded-sm bg-rose-500/10 px-1 font-semibold text-rose-700 dark:text-rose-300">
          -{units_removed}
        </span>
      )}
    </span>
  )
}

export function HistoryPanel({ repoId, activeSnapshotId, onSelect }: HistoryPanelProps) {
  const [snapshots, setSnapshots] = useState<SnapshotSummary[]>([])
  const scrollRef = useRef<HTMLDivElement>(null)
  const [containerWidth, setContainerWidth] = useState(0)

  useEffect(() => {
    fetch(`/api/repos/${repoId}/snapshots`)
      .then((r) => (r.ok ? r.json() : []))
      .then(setSnapshots)
      .catch(() => setSnapshots([]))
  }, [repoId])

  useEffect(() => {
    if (!scrollRef.current) return
    const el = scrollRef.current
    const update = () => setContainerWidth(el.clientWidth)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (snapshots.length > 0 && scrollRef.current) {
      requestAnimationFrame(() => {
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight })
      })
    }
  }, [snapshots])

  const activeId = activeSnapshotId ?? snapshots[snapshots.length - 1]?.id ?? null

  const totalRows = snapshots.length
  const totalH = totalRows * ROW_STRIDE - (totalRows > 0 ? ROW_GAP : 0)
  const graphBaseWidth = CARD_W + GRAPH_SIDE_PAD * 2
  const graphBaseHeight = totalH + GRAPH_TOP_PAD + 24
  const fitScale = Math.min(1, containerWidth > 0 ? containerWidth / Math.max(1, graphBaseWidth) : 1)
  const canvasWidth = graphBaseWidth * fitScale
  const canvasHeight = graphBaseHeight * fitScale

  const connectors = useMemo(() => {
    const lines: React.ReactNode[] = []
    for (let i = 1; i < snapshots.length; i++) {
      const x = CARD_W / 2
      const y1 = (i - 1) * ROW_STRIDE + CARD_H
      const y2 = i * ROW_STRIDE
      const delay = revealDelay(i, totalRows)
      const activeIdx = snapshots.findIndex((s) => s.id === activeId)
      const isOnActive = i <= activeIdx

      lines.push(
        <line
          key={`conn-${i}`}
          x1={x}
          y1={y1}
          x2={x}
          y2={y2}
          stroke="currentColor"
          strokeWidth={1.25}
          strokeLinecap="round"
          className={cn(
            isOnActive ? "text-primary/55" : "text-border",
            "history-connector-reveal",
          )}
          style={{
            animationDelay: `${delay}ms`,
            animationDuration: `${REVEAL_ITEM_MS}ms`,
          }}
        />,
      )
    }
    return lines
  }, [snapshots, activeId, totalRows])

  if (snapshots.length === 0) {
    return (
      <p className="text-xs text-muted-foreground/50 text-center py-4">
        No snapshots yet
      </p>
    )
  }

  return (
    <div
      ref={scrollRef}
      className="w-full min-w-0 overflow-x-hidden overflow-y-auto px-3 py-2"
    >
      <div className="flex w-full min-h-full justify-center">
        <div className="relative" style={{ width: canvasWidth, height: canvasHeight }}>
          <div
            className="relative"
            style={{
              width: graphBaseWidth,
              height: graphBaseHeight,
              transform: `scale(${fitScale})`,
              transformOrigin: "top left",
            }}
          >
            <div className="absolute" style={{ top: GRAPH_TOP_PAD, left: GRAPH_SIDE_PAD }}>
              <div className="relative" style={{ width: CARD_W, height: totalH + 24 }}>
                <svg
                  className="absolute inset-0 pointer-events-none z-0"
                  width={CARD_W}
                  height={totalH}
                >
                  {connectors}
                </svg>

                {snapshots.map((snap, i) => {
                  const isActive = activeId === snap.id
                  const activeIdx = snapshots.findIndex((s) => s.id === activeId)
                  const onActivePath = i <= activeIdx
                  const delay = revealDelay(i, totalRows)

                  return (
                    <button
                      key={snap.id}
                      type="button"
                      className={cn(
                        "absolute z-10 flex flex-col justify-center gap-0.5 rounded-md border px-2.5 transition-colors text-left cursor-pointer history-node-reveal",
                        isActive
                          ? "border-primary/60 bg-card text-foreground shadow-sm ring-1 ring-primary/35"
                          : onActivePath
                            ? "border-border bg-card text-foreground shadow-sm hover:bg-muted"
                            : "border-border/70 bg-card text-muted-foreground hover:text-foreground hover:border-border hover:bg-muted",
                      )}
                      style={{
                        left: 0,
                        top: i * ROW_STRIDE,
                        width: CARD_W,
                        height: CARD_H,
                        animationDelay: `${delay}ms`,
                        animationDuration: `${REVEAL_ITEM_MS}ms`,
                      }}
                      onClick={() => onSelect(snap.id)}
                    >
                      <div className="flex items-center gap-1 text-[10px] leading-tight">
                        <span className="font-mono font-medium">
                          {snap.commit_sha.slice(0, 7)}
                        </span>
                        <span
                          className={cn(
                            "ml-auto shrink-0",
                            isActive ? "text-primary/80" : "text-muted-foreground/75",
                          )}
                        >
                          {relativeTime(snap.commit_time)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-[10px] leading-tight">
                        <DeltaBadges snap={snap} />
                      </div>
                      <p
                        className={cn(
                          "text-[10px] truncate leading-tight",
                          isActive || onActivePath ? "text-foreground/70" : "text-muted-foreground/60",
                        )}
                      >
                        {snap.commit_message}
                      </p>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
