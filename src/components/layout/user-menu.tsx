"use client"

import { useSyncExternalStore } from "react"
import { useRouter } from "next/navigation"
import { Settings, LogOut } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface UserMenuProps {
  user: { id: string; username: string }
  workspaceSlug: string
}

export function UserMenu({ user, workspaceSlug }: UserMenuProps) {
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false)
  const router = useRouter()

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/sign-in")
    router.refresh()
  }

  const avatar = (
    <Avatar className="h-6 w-6">
      <AvatarFallback className="text-[10px]">
        {user.username[0].toUpperCase()}
      </AvatarFallback>
    </Avatar>
  )

  if (!mounted) {
    return <div className="rounded-full">{avatar}</div>
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button className="rounded-full cursor-pointer">{avatar}</button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
          {user.username}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="cursor-pointer" onClick={() => router.push(`/${workspaceSlug}/settings`)}>
          <Settings className="h-4 w-4" />
          Settings
        </DropdownMenuItem>
        <DropdownMenuItem className="cursor-pointer" onClick={handleLogout}>
          <LogOut className="h-4 w-4" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
