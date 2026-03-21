import { notFound } from "next/navigation"
import { getWorkspaceBySlug } from "@/features/workspace/queries"
import { getProjectBySlug } from "@/features/projects/queries"

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ workspace: string; slug: string }>
}) {
  const { workspace: workspaceSlug, slug } = await params
  const workspace = await getWorkspaceBySlug(workspaceSlug)
  if (!workspace) notFound()

  const project = await getProjectBySlug(workspace.id, slug)
  if (!project) notFound()

  return <div />
}
