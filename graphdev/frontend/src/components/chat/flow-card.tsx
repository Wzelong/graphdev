"use client"

import { Eye } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Flow } from "@/lib/parse-flow-blocks"

interface FlowCardProps {
  flow: Flow
  isActive: boolean
  onClick: () => void
}

export function FlowCard({ flow, isActive, onClick }: FlowCardProps) {
  const edgeCount = flow.edge_keys?.length ?? 0

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-2 rounded-md border px-3 py-2 text-left transition-colors cursor-pointer my-2",
        isActive
          ? "border-primary/50 bg-primary/5 ring-1 ring-primary/20"
          : "border-border hover:bg-muted",
      )}
    >
      <Eye className={cn("size-3.5 shrink-0", isActive ? "text-primary" : "text-muted-foreground/50")} />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium truncate">{flow.label}</p>
        {flow.description && (
          <p className="text-[11px] text-muted-foreground truncate">{flow.description}</p>
        )}
      </div>
      <span className="text-[10px] text-muted-foreground/60 shrink-0">
        {flow.node_ids.length} nodes{edgeCount > 0 && ` · ${edgeCount} edges`}
      </span>
    </button>
  )
}
