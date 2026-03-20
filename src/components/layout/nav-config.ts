import { LucideIcon, LayoutDashboard, Inbox, FolderKanban, Settings } from "lucide-react"

export interface NavItem {
  href: string
  icon: LucideIcon
  label: string
}

export const navItems: NavItem[] = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/inbox", icon: Inbox, label: "Inbox" },
  { href: "/projects", icon: FolderKanban, label: "Projects" },
  { href: "/settings", icon: Settings, label: "Settings" },
]
