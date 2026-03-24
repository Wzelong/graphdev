"use client"

import { useState } from "react"
import { useParams } from "next/navigation"
import { MobileViewSelector, type MobileView } from "@/components/layout/mobile-view-selector"
import { ExplorerHeader, type ExplorerTab } from "@/components/layout/explorer-header"
import { HistoryPanel } from "@/components/explorer/history-panel"
import { FileTree } from "@/components/explorer/file-tree"
import { SnapshotBar } from "@/components/graph/snapshot-bar"
import { ChatPanel } from "@/components/chat/chat-panel"

export default function RepoPage() {
  const { repo: repoId } = useParams<{ repo: string }>()
  const [mobileView, setMobileView] = useState<MobileView>("graph")
  const [explorerTab, setExplorerTab] = useState<ExplorerTab>("files")
  const [activeSnapshotId, setActiveSnapshotId] = useState<string | null>(null)

  return (
    <div className="h-[calc(100vh-2.75rem)] flex flex-col">
      <MobileViewSelector view={mobileView} onViewChange={setMobileView} />

      <div className="flex-1 flex flex-col min-[1430px]:flex-row overflow-hidden">
        <div
          className={`${mobileView === "explorer" ? "flex" : "hidden"} min-[1430px]:flex w-full min-[1430px]:w-[450px] shrink-0 flex-col flex-1 min-[1430px]:flex-initial overflow-hidden border-r`}
        >
          <ExplorerHeader tab={explorerTab} onTabChange={setExplorerTab} />
          <div className="flex-1 overflow-auto">
            {explorerTab === "history" ? (
              <HistoryPanel
                repoId={repoId}
                activeSnapshotId={activeSnapshotId}
                onSelect={setActiveSnapshotId}
              />
            ) : (
              <FileTree repoId={repoId} snapshotId={activeSnapshotId} />
            )}
          </div>
        </div>

        <div
          className={`${mobileView === "graph" ? "flex" : "hidden"} min-[1430px]:flex flex-1 min-w-0 flex-col overflow-hidden`}
        >
          <SnapshotBar repoId={repoId} snapshotId={activeSnapshotId} />
          <div className="flex-1 p-3 text-xs text-muted-foreground">Graph</div>
        </div>

        <div
          className={`${mobileView === "chat" ? "flex" : "hidden"} min-[1430px]:flex w-full min-[1430px]:w-[450px] shrink-0 flex-col flex-1 min-[1430px]:flex-initial overflow-hidden border-l`}
        >
          <ChatPanel repoId={repoId} />
        </div>
      </div>
    </div>
  )
}
