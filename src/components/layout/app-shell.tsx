import { AppHeader } from "./app-header"
import { AppSidebar } from "./app-sidebar"
import { MainContent } from "./main-content"

interface AppShellProps {
  user: { id: string; username: string }
  children: React.ReactNode
}

export function AppShell({ user, children }: AppShellProps) {
  return (
    <>
      <AppHeader user={user} />
      <AppSidebar />
      <MainContent>{children}</MainContent>
    </>
  )
}
