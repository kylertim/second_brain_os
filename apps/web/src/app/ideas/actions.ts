"use server"

import { revalidatePath } from "next/cache"

import {
  createIdea,
  deleteIdea,
  updateIdea,
} from "@/lib/ideas/actions"

export type CreateIdeaFormState =
  | {
      status: "idle"
      fieldErrors?: undefined
      message?: undefined
    }
  | {
      status: "success"
      fieldErrors?: undefined
      message: string
    }
  | {
      status: "error"
      fieldErrors?: {
        title?: string
        content?: string
      }
      message: string
    }

function copyStringField(
  source: FormData,
  destination: FormData,
  field: string,
) {
  const value = source.get(field)

  if (typeof value === "string") {
    destination.set(field, value)
  }
}

export async function submitIdea(
  _previousState: CreateIdeaFormState,
  formData: FormData,
): Promise<CreateIdeaFormState> {
  const safeFormData = new FormData()

  copyStringField(formData, safeFormData, "title")
  copyStringField(formData, safeFormData, "content")

  const result = await createIdea(safeFormData)

  if (!result.ok) {
    if (result.code === "VALIDATION_ERROR") {
      return {
        status: "error",
        message: "Please fix the highlighted fields.",
        fieldErrors: result.fieldErrors,
      }
    }

    return {
      status: "error",
      message: result.message,
    }
  }

  revalidatePath("/ideas")

  return {
    status: "success",
    message: "Idea saved.",
  }
}

export async function submitIdeaUpdate(formData: FormData) {
  const safeFormData = new FormData()

  copyStringField(formData, safeFormData, "id")
  copyStringField(formData, safeFormData, "title")
  copyStringField(formData, safeFormData, "content")

  const result = await updateIdea(safeFormData)

  if (result.ok) {
    revalidatePath("/ideas")
  }

  return result
}

export async function submitIdeaDelete(formData: FormData) {
  const safeFormData = new FormData()

  copyStringField(formData, safeFormData, "id")

  const result = await deleteIdea(safeFormData)

  if (result.ok) {
    revalidatePath("/ideas")
  }

  return result
}