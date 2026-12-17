import { NextRequest, NextResponse } from "next/server"

import { getAppUrl } from "@/lib/auth/config"
import { createClient } from "@/lib/supabase/server"

function safeRedirect(path: string) {
  const response = NextResponse.redirect(new URL(path, getAppUrl()))
  response.headers.set("Cache-Control", "private, no-store")
  return response
}

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash")

  if (!tokenHash) {
    return safeRedirect("/login?error=confirmation_failed")
  }

  const supabase = await createClient()

  const { error } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type: "email",
  })

  if (error) {
    return safeRedirect("/login?error=confirmation_failed")
  }

  return safeRedirect("/account")
}