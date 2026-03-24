"use client"

import { History, FolderTree } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

export type ExplorerTab = "history" | "files"

interface ExplorerHeaderProps {
  tab: ExplorerTab
  onTabChange: (tab: ExplorerTab) => void
}

export function ExplorerHeader({ tab, onTabChange }: ExplorerHeaderProps) {
  return (
    <TooltipProvider>
      <div className="px-2 py-2 flex items-center justify-between border-b h-10">
        <div className="inline-flex items-center rounded-md border border-input">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onTabChange("files")}
                className={cn(
                  "h-6 w-6 p-0 rounded-r-none border-r cursor-pointer",
                  tab === "files" && "bg-accent text-accent-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <FolderTree className="h-3.5 w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Files</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onTabChange("history")}
                className={cn(
                  "h-6 w-6 p-0 rounded-l-none cursor-pointer",
                  tab === "history" && "bg-accent text-accent-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <History className="h-3.5 w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>History</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </TooltipProvider>
  )
}
