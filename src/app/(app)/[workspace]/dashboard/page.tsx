import { getWorkspaceBySlug, getWorkspaceMemberCount } from "@/features/workspace/queries"
import { PageContainer } from "@/components/shared/page-container"
import { notFound } from "next/navigation"

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ workspace: string }>
}) {
  const { workspace: slug } = await params
  const workspace = await getWorkspaceBySlug(slug)
  if (!workspace) notFound()

  const memberCount = await getWorkspaceMemberCount(workspace.id)

  return (
    <PageContainer>
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Welcome back to {workspace.name}
        </h1>
        <p className="text-sm text-muted-foreground">
          {memberCount} {memberCount === 1 ? "member" : "members"}
        </p>
      </div>
    </PageContainer>
  )
}
