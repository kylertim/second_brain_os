"use server"

import { requireUser } from "@/lib/auth/server"
import {
  IDEA_CONTENT_MAX_LENGTH,
  IDEA_TITLE_MAX_LENGTH,
  type CreateIdeaResult,
  type DeleteIdeaResult,
  type UpdateIdeaResult,
} from "@/lib/ideas/contract"
import { createClient } from "@/lib/supabase/server"

export async function createIdea(
  formData: FormData,
): Promise<CreateIdeaResult> {
  // Revalidate identity on every write, even if the calling page
  // is already inside an authenticated layout.
  await requireUser()

  const titleEntry = formData.get("title")
  const contentEntry = formData.get("content")

  const fieldErrors: {
    title?: string
    content?: string
  } = {}

  if (typeof titleEntry !== "string") {
    fieldErrors.title = "Title is required."
  }

  if (
    contentEntry !== null &&
    typeof contentEntry !== "string"
  ) {
    fieldErrors.content = "Content must be text."
  }

  const title =
    typeof titleEntry === "string" ? titleEntry.trim() : ""

  const content =
    typeof contentEntry === "string" ? contentEntry.trim() : ""

  if (!fieldErrors.title && title.length === 0) {
    fieldErrors.title = "Title is required."
  }

  if (
    !fieldErrors.title &&
    title.length > IDEA_TITLE_MAX_LENGTH
  ) {
    fieldErrors.title =
      `Title must be ${IDEA_TITLE_MAX_LENGTH} characters or fewer.`
  }

  if (
    !fieldErrors.content &&
    content.length > IDEA_CONTENT_MAX_LENGTH
  ) {
    fieldErrors.content =
      `Content must be ${IDEA_CONTENT_MAX_LENGTH} characters or fewer.`
  }

  if (fieldErrors.title || fieldErrors.content) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      fieldErrors,
    }
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from("ideas")
    .insert({
      title,
      content,
    })
    .select(
      "id,title,content,created_at,updated_at",
    )
    .single()

    if (error) {
  console.error("Idea creation failed:", {
    code: error.code,
  })

  return {
    ok: false,
    code: "CREATE_FAILED",
    message: "Unable to save idea. Please try again.",
  }
}

  return {
    ok: true,
    idea: data,
  }
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function updateIdea(
  formData: FormData,
): Promise<UpdateIdeaResult> {
  await requireUser()

  const idEntry = formData.get("id")
  const titleEntry = formData.get("title")
  const contentEntry = formData.get("content")

  const fieldErrors: {
    id?: string
    title?: string
    content?: string
  } = {}

  const id =
    typeof idEntry === "string" ? idEntry.trim() : ""

  const title =
    typeof titleEntry === "string" ? titleEntry.trim() : ""

  const content =
    typeof contentEntry === "string" ? contentEntry.trim() : ""

  if (!UUID_PATTERN.test(id)) {
    fieldErrors.id = "Invalid idea."
  }

  if (typeof titleEntry !== "string" || title.length === 0) {
    fieldErrors.title = "Title is required."
  } else if (title.length > IDEA_TITLE_MAX_LENGTH) {
    fieldErrors.title =
      `Title must be ${IDEA_TITLE_MAX_LENGTH} characters or fewer.`
  }

  if (
    contentEntry !== null &&
    typeof contentEntry !== "string"
  ) {
    fieldErrors.content = "Content must be text."
  } else if (content.length > IDEA_CONTENT_MAX_LENGTH) {
    fieldErrors.content =
      `Content must be ${IDEA_CONTENT_MAX_LENGTH} characters or fewer.`
  }

  if (
    fieldErrors.id ||
    fieldErrors.title ||
    fieldErrors.content
  ) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      fieldErrors,
    }
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from("ideas")
    .update({
      title,
      content,
    })
    .eq("id", id)
    .select(
      "id,title,content,created_at,updated_at",
    )
    .maybeSingle()

  if (error) {
    console.error("Idea update failed:", {
      code: error.code,
    })

    return {
      ok: false,
      code: "UPDATE_FAILED",
      message: "Unable to update idea. Please try again.",
    }
  }

  if (!data) {
    return {
      ok: false,
      code: "NOT_FOUND",
      message: "Idea not found.",
    }
  }

  return {
    ok: true,
    idea: data,
  }
}

export async function deleteIdea(
  formData: FormData,
): Promise<DeleteIdeaResult> {
  await requireUser()

  const idEntry = formData.get("id")

  const id =
    typeof idEntry === "string" ? idEntry.trim() : ""

  if (!UUID_PATTERN.test(id)) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      fieldErrors: {
        id: "Invalid idea.",
      },
    }
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from("ideas")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle()

  if (error) {
    console.error("Idea deletion failed:", {
      code: error.code,
    })

    return {
      ok: false,
      code: "DELETE_FAILED",
      message: "Unable to delete idea. Please try again.",
    }
  }

  if (!data) {
    return {
      ok: false,
      code: "NOT_FOUND",
      message: "Idea not found.",
    }
  }

  return {
    ok: true,
    id: data.id,
  }
}