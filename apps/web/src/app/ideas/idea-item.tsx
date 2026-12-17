"use client"

import {
  useState,
  useTransition,
  type FormEvent,
} from "react"

import type { IdeaListItem } from "@/lib/ideas/contract"

import {
  submitIdeaDelete,
  submitIdeaUpdate,
} from "./actions"

type Feedback = {
  status: "idle" | "success" | "error"
  message?: string
  titleError?: string
  contentError?: string
}

function getFieldError(
  result: unknown,
  field: "title" | "content",
): string | undefined {
  if (
    typeof result !== "object" ||
    result === null ||
    !("fieldErrors" in result)
  ) {
    return undefined
  }

  const fieldErrors = (
    result as {
      fieldErrors?: unknown
    }
  ).fieldErrors

  if (
    typeof fieldErrors !== "object" ||
    fieldErrors === null
  ) {
    return undefined
  }

  const value = (
    fieldErrors as Record<string, unknown>
  )[field]

  return typeof value === "string" ? value : undefined
}

export function IdeaItem({
  idea,
}: {
  idea: IdeaListItem
}) {
  const [editing, setEditing] = useState(false)
  const [confirmingDelete, setConfirmingDelete] =
    useState(false)

  const [title, setTitle] = useState(idea.title)
  const [content, setContent] = useState(idea.content)

  const [feedback, setFeedback] = useState<Feedback>({
    status: "idle",
  })

  const [updatePending, startUpdate] = useTransition()
  const [deletePending, startDelete] = useTransition()

  const pending = updatePending || deletePending

  
  function startEditing() {
    setConfirmingDelete(false)
    setFeedback({ status: "idle" })
    setTitle(idea.title)
    setContent(idea.content)
    setEditing(true)
  }

  function cancelEditing() {
    setTitle(idea.title)
    setContent(idea.content)
    setFeedback({ status: "idle" })
    setEditing(false)
  }

  function handleUpdate(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    const formData = new FormData()

    formData.set("id", idea.id)
    formData.set("title", title)
    formData.set("content", content)

    setFeedback({ status: "idle" })

    startUpdate(async () => {
      const result = await submitIdeaUpdate(formData)

      if (result.ok) {
        setFeedback({
          status: "success",
          message: "Idea updated.",
        })
        setEditing(false)
        return
      }

      if (result.code === "VALIDATION_ERROR") {
        setFeedback({
          status: "error",
          message: "Please fix the highlighted fields.",
          titleError: getFieldError(result, "title"),
          contentError: getFieldError(result, "content"),
        })
        return
      }

      if (result.code === "NOT_FOUND") {
        setFeedback({
          status: "error",
          message: "This idea no longer exists.",
        })
        return
      }

      setFeedback({
        status: "error",
        message: "Unable to update idea. Please try again.",
      })
    })
  }

  function handleDelete() {
    const formData = new FormData()

    formData.set("id", idea.id)

    setFeedback({ status: "idle" })

    startDelete(async () => {
      const result = await submitIdeaDelete(formData)

      if (result.ok) {
        setFeedback({
          status: "success",
          message: "Idea deleted.",
        })
        return
      }

      setConfirmingDelete(false)

      if (result.code === "NOT_FOUND") {
        setFeedback({
          status: "error",
          message: "This idea no longer exists.",
        })
        return
      }

      if (result.code === "VALIDATION_ERROR") {
        setFeedback({
          status: "error",
          message: "Unable to delete this idea.",
        })
        return
      }

      setFeedback({
        status: "error",
        message: "Unable to delete idea. Please try again.",
      })
    })
  }

  const titleError = feedback.titleError
  const contentError = feedback.contentError

  if (editing) {
    return (
      <article className="space-y-4">
        <form
          onSubmit={handleUpdate}
          aria-busy={updatePending}
          className="space-y-4"
        >
          <div className="space-y-2">
            <label
              htmlFor={`idea-${idea.id}-title`}
              className="block font-medium"
            >
              Title
            </label>

            <input
              id={`idea-${idea.id}-title`}
              name="title"
              type="text"
              required
              maxLength={200}
              value={title}
              onChange={(event) =>
                setTitle(event.target.value)
              }
              aria-invalid={Boolean(titleError)}
              aria-describedby={
                titleError
                  ? `idea-${idea.id}-title-error`
                  : undefined
              }
              className="w-full rounded-md border px-3 py-2"
            />

            {titleError ? (
              <p
                id={`idea-${idea.id}-title-error`}
                role="alert"
                className="text-sm"
              >
                {titleError}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <label
              htmlFor={`idea-${idea.id}-content`}
              className="block font-medium"
            >
              Content
            </label>

            <textarea
              id={`idea-${idea.id}-content`}
              name="content"
              rows={6}
              maxLength={20_000}
              value={content}
              onChange={(event) =>
                setContent(event.target.value)
              }
              aria-invalid={Boolean(contentError)}
              aria-describedby={
                contentError
                  ? `idea-${idea.id}-content-error`
                  : undefined
              }
              className="w-full rounded-md border px-3 py-2"
            />

            {contentError ? (
              <p
                id={`idea-${idea.id}-content-error`}
                role="alert"
                className="text-sm"
              >
                {contentError}
              </p>
            ) : null}
          </div>

          {feedback.message ? (
            <p role="alert" aria-live="polite">
              {feedback.message}
            </p>
          ) : null}

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={pending}
              className="rounded-md border px-4 py-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {updatePending
                ? "Saving changes..."
                : "Save changes"}
            </button>

            <button
              type="button"
              disabled={pending}
              onClick={cancelEditing}
              className="rounded-md border px-4 py-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>
          </div>
        </form>
      </article>
    )
  }

  return (
    <article className="space-y-3">
      <div className="space-y-2">
        <h3 className="font-semibold">
          {idea.title}
        </h3>

        {idea.content ? (
          <p className="whitespace-pre-wrap">
            {idea.content}
          </p>
        ) : null}
      </div>

      {confirmingDelete ? (
        <div
          role="group"
          aria-label={`Confirm deletion of ${idea.title}`}
          className="space-y-2"
        >
          <p>
            Delete this idea? This cannot be undone.
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={pending}
              onClick={handleDelete}
              className="rounded-md border px-4 py-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {deletePending
                ? "Deleting..."
                : "Confirm delete"}
            </button>

            <button
              type="button"
              disabled={pending}
              onClick={() =>
                setConfirmingDelete(false)
              }
              className="rounded-md border px-4 py-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="flex gap-2">
          <button
            type="button"
            disabled={pending}
            onClick={startEditing}
            className="rounded-md border px-4 py-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Edit
          </button>

          <button
            type="button"
            disabled={pending}
            onClick={() => {
              setFeedback({ status: "idle" })
              setConfirmingDelete(true)
            }}
            className="rounded-md border px-4 py-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Delete
          </button>
        </div>
      )}

      {feedback.message ? (
        <p
          role={
            feedback.status === "error"
              ? "alert"
              : "status"
          }
          aria-live="polite"
        >
          {feedback.message}
        </p>
      ) : null}
    </article>
  )
}