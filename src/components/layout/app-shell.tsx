import { AppHeader } from "./app-header"
import { AppSidebar } from "./app-sidebar"
import { MainContent } from "./main-content"

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AppHeader />
      <AppSidebar />
      <MainContent>{children}</MainContent>
    </>
  )
}
