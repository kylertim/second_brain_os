"use server"

import { revalidatePath } from "next/cache"

import {
  createIdea,
  deleteIdea,
  updateIdea,
} from "@/lib/ideas/actions"

export type CreateIdeaFormState =
  | {
      ok: true
      message: string
    }
  | {
      ok: false
      message: string
      fieldErrors?: {
        title?: string
        content?: string
      }
    }

export async function submitIdea(
  _previousState: CreateIdeaFormState | undefined,
  formData: FormData,
): Promise<CreateIdeaFormState> {
  const result = await createIdea(formData)

  if (!result.ok) {
    if (result.code === "VALIDATION_ERROR") {
      return {
        ok: false,
        message: "Please fix the highlighted fields.",
        fieldErrors: result.fieldErrors,
      }
    }

    return {
      ok: false,
      message: result.message,
    }
  }

  revalidatePath("/ideas")

  return {
    ok: true,
    message: "Idea saved.",
  }
}

export async function submitIdeaUpdate(
  formData: FormData,
) {
  const result = await updateIdea(formData)

  if (result.ok) {
    revalidatePath("/ideas")
  }

  return result
}

export async function submitIdeaDelete(
  formData: FormData,
) {
  const result = await deleteIdea(formData)

  if (result.ok) {
    revalidatePath("/ideas")
  }

  return result
}