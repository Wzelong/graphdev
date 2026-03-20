import { NextResponse } from "next/server"
import { clearSession } from "@/features/auth/session"

export async function POST() {
  await clearSession()
  return NextResponse.json({ success: true })
}
