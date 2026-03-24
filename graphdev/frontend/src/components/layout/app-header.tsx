"use client"

import Link from "next/link"
import { Logo } from "@/components/logo"
import { ThemeToggle } from "./theme-toggle"
import { RepoSwitcher } from "./repo-switcher"

interface Repo {
  id: string
  name: string
  remote_url: string | null
}

interface AppHeaderProps {
  repo?: Repo
  repos?: Repo[]
}

export function AppHeader({ repo, repos }: AppHeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 h-11 md:h-12 lg:h-[54px] border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 flex items-center z-50">
      <div className="w-11 md:w-10 lg:w-11 flex items-center justify-center">
        <Link href="/">
          <Logo
            width={28}
            height={28}
            className="cursor-pointer w-[18px] h-[18px] md:w-5 md:h-5 lg:w-[28px] lg:h-[28px]"
          />
        </Link>
      </div>

      {repo && repos && (
        <div className="flex items-center gap-1">
          <span className="text-muted-foreground/40 text-lg font-light select-none">/</span>
          <RepoSwitcher repo={repo} repos={repos} />
        </div>
      )}

      <div className="flex-1" />

      <div className="flex items-center gap-1.5 md:gap-2 pr-2 md:pr-3 lg:pr-2">
        <ThemeToggle />
      </div>
    </header>
  )
}
