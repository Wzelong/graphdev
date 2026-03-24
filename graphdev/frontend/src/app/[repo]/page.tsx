"use client"

import { useEffect } from "react"
import { useParams, useRouter } from "next/navigation"

export default function RepoPage() {
  const { repo: repoId } = useParams<{ repo: string }>()
  const router = useRouter()

  useEffect(() => {
    fetch(`/api/repos/${repoId}/snapshots`)
      .then((r) => (r.ok ? r.json() : []))
      .then((snapshots) => {
        if (snapshots.length > 0) {
          const latest = snapshots[snapshots.length - 1]
          router.replace(`/${repoId}/${latest.id}`)
        }
      })
      .catch(() => {})
  }, [repoId, router])

  return null
}
