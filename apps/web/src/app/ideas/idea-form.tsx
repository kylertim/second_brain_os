"use client"

import { useActionState, useEffect, useRef } from "react"

import {
  submitIdea,
  type CreateIdeaFormState,
} from "./actions"

const initialState: CreateIdeaFormState = {
  status: "idle",
}

export function IdeaForm() {
  const formRef = useRef<HTMLFormElement>(null)

  const [state, formAction, pending] = useActionState(
    submitIdea,
    initialState,
  )

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset()
    }
  }, [state.status])

  const titleError = state.fieldErrors?.title
  const contentError = state.fieldErrors?.content

  return (
    <form
      ref={formRef}
      action={formAction}
      aria-busy={pending}
      className="space-y-4"
    >
      <div className="space-y-2">
        <label
          htmlFor="idea-title"
          className="block font-medium"
        >
          Title
        </label>

        <input
          id="idea-title"
          name="title"
          type="text"
          required
          maxLength={200}
          aria-invalid={Boolean(titleError)}
          aria-describedby={
            titleError ? "idea-title-error" : undefined
          }
          className="w-full rounded-md border px-3 py-2"
        />

        {titleError ? (
          <p
            id="idea-title-error"
            role="alert"
            className="text-sm"
          >
            {titleError}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <label
          htmlFor="idea-content"
          className="block font-medium"
        >
          Content
        </label>

        <textarea
          id="idea-content"
          name="content"
          rows={6}
          maxLength={20_000}
          aria-invalid={Boolean(contentError)}
          aria-describedby={
            contentError ? "idea-content-error" : undefined
          }
          className="w-full rounded-md border px-3 py-2"
        />

        {contentError ? (
          <p
            id="idea-content-error"
            role="alert"
            className="text-sm"
          >
            {contentError}
          </p>
        ) : null}
      </div>

      {state.message ? (
        <p
          role={state.status === "error" ? "alert" : "status"}
          aria-live="polite"
        >
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="rounded-md border px-4 py-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Saving idea..." : "Save idea"}
      </button>
    </form>
  )
}