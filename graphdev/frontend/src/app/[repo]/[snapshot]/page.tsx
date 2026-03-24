"use client"

import { useParams } from "next/navigation"
import { RepoView } from "@/components/repo-view"

export default function SnapshotPage() {
  const { repo: repoId, snapshot: snapshotId } = useParams<{ repo: string; snapshot: string }>()
  return <RepoView repoId={repoId} snapshotId={snapshotId} />
}
