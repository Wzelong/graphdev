"use client"

import Link from "next/link"
import { ThemeToggle } from "./theme-toggle"

export function AppHeader() {
  return (
    <header className="fixed top-0 left-0 right-0 h-12 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 flex items-center justify-between px-4 z-50">
      <Link href="/" className="font-semibold text-sm">
        GraphDev
      </Link>
      <ThemeToggle />
    </header>
  )
}
