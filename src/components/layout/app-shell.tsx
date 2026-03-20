import { AppHeader } from "./app-header"
import { AppSidebar } from "./app-sidebar"
import { MainContent } from "./main-content"

interface AppShellProps {
  user: { id: string; username: string }
  workspace: { id: string; name: string; slug: string }
  workspaces: { id: string; name: string; slug: string }[]
  children: React.ReactNode
}

export function AppShell({ user, workspace, workspaces, children }: AppShellProps) {
  return (
    <>
      <AppHeader user={user} workspace={workspace} workspaces={workspaces} />
      <AppSidebar workspaceSlug={workspace.slug} />
      <MainContent>{children}</MainContent>
    </>
  )
}
