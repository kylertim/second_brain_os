import "server-only"

import { requireUser } from "@/lib/auth/server"
import type { ListIdeasResult } from "@/lib/ideas/contract"
import { createClient } from "@/lib/supabase/server"

export async function listIdeas(): Promise<ListIdeasResult> {
  await requireUser()

  const supabase = await createClient()

  const { data, error } = await supabase
    .from("ideas")
    .select("id,title,content,created_at,updated_at")
    .order("created_at", {
      ascending: false,
    })

  if (error) {
    console.error("Idea read failed:", {
      code: error.code,
    })

    return {
      ok: false,
      code: "READ_FAILED",
      message: "Unable to load ideas. Please try again.",
    }
  }

  return {
    ok: true,
    ideas: data ?? [],
  }
}