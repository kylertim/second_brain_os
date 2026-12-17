import "server-only"

import { redirect } from "next/navigation"

import { createClient } from "@/lib/supabase/server"

export async function getAuthenticatedUserId(): Promise<string | null> {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getClaims()

  if (error) {
    return null
  }

  const userId = data?.claims?.sub

  return typeof userId === "string" ? userId : null
}

export async function requireUser() {
  const userId = await getAuthenticatedUserId()

  if (!userId) {
    redirect("/login")
  }

  return {
    id: userId,
  }
}