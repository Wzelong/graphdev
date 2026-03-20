import { requireAuth } from "@/lib/auth/guard"
import { AppShell } from "@/components/layout/app-shell"

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAuth()
  return <AppShell user={user}>{children}</AppShell>
}
