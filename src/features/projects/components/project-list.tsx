"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { MoreHorizontal, Pencil, Archive, ArchiveRestore, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ProjectFormDialog } from "./project-form-dialog"
import { statusConfig } from "../project-status"
import { iconConfig } from "../project-icon"
import type { ProjectInfo, ProjectStatus, ProjectIcon } from "../types"

interface ProjectListProps {
  projects: ProjectInfo[]
  workspaceId: string
  workspaceSlug: string
}

export function ProjectList({ projects, workspaceId, workspaceSlug }: ProjectListProps) {
  const router = useRouter()
  const [deleteTarget, setDeleteTarget] = useState<ProjectInfo | null>(null)
  const [deleting, setDeleting] = useState(false)

  const handleArchive = async (project: ProjectInfo) => {
    const newStatus = project.status === "archived" ? "active" : "archived"
    try {
      const res = await fetch(`/api/workspaces/${workspaceId}/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || "Failed to update status")
        return
      }
      toast.success(newStatus === "archived" ? "Project archived" : "Project restored")
      router.refresh()
    } catch {
      toast.error("Network error")
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/workspaces/${workspaceId}/projects/${deleteTarget.id}`, {
        method: "DELETE",
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || "Failed to delete project")
        return
      }
      toast.success("Project deleted")
      setDeleteTarget(null)
      router.refresh()
    } catch {
      toast.error("Network error")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <div className="rounded-lg border divide-y">
        {projects.map((project) => {
          const ic = iconConfig[project.icon ?? "folder-kanban"]
          const sc = statusConfig[project.status]
          const Icon = ic.icon
          const isArchived = project.status === "archived"

          return (
            <div
              key={project.id}
              className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50 cursor-pointer"
              onClick={() => router.push(`/${workspaceSlug}/projects/${project.slug}`)}
            >
              <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
              <span className="text-sm font-medium truncate min-w-0 flex-1">{project.name}</span>
              <Badge variant={sc.variant} className="shrink-0">{sc.label}</Badge>
              <span className="text-xs text-muted-foreground shrink-0 tabular-nums">
                {formatRelativeTime(project.updatedAt)}
              </span>
              <div className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0" onClick={(e) => e.stopPropagation()}>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon-xs" className="h-6 w-6 cursor-pointer text-muted-foreground">
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40">
                    <ProjectFormDialog
                      workspaceId={workspaceId}
                      workspaceSlug={workspaceSlug}
                      project={project}
                      trigger={
                        <DropdownMenuItem className="cursor-pointer" onSelect={(e) => e.preventDefault()}>
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </DropdownMenuItem>
                      }
                    />
                    <DropdownMenuItem className="cursor-pointer" onSelect={() => handleArchive(project)}>
                      {isArchived ? (
                        <><ArchiveRestore className="h-3.5 w-3.5" /> Restore</>
                      ) : (
                        <><Archive className="h-3.5 w-3.5" /> Archive</>
                      )}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10"
                      onSelect={() => setDeleteTarget(project)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          )
        })}
      </div>

      <Dialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null) }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete project</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <span className="font-medium text-foreground">{deleteTarget?.name}</span>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(null)} disabled={deleting}>
              Cancel
            </Button>
            <Button variant="destructive" size="sm" onClick={handleDelete} disabled={deleting}>
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

function formatRelativeTime(date: Date): string {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  const weeks = Math.floor(days / 7)
  const months = Math.floor(days / 30)
  const years = Math.floor(days / 365)

  if (seconds < 60) return `${seconds}s`
  if (minutes < 60) return `${minutes}m`
  if (hours < 24) return `${hours}h`
  if (days < 7) return `${days}d`
  if (weeks < 5) return `${weeks}w`
  if (months < 12) return `${months}mo`
  return `${years}y`
}
