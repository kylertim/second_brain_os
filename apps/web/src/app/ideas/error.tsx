"use client"

export default function IdeasError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <div
        role="alert"
        className="space-y-4 rounded-md border p-4"
      >
        <h1 className="text-xl font-semibold">
          Unable to load Idea Inbox
        </h1>

        <p>
          Something went wrong while loading your ideas.
        </p>

        <button
          type="button"
          onClick={reset}
          className="rounded-md border px-4 py-2"
        >
          Try again
        </button>
      </div>
    </main>
  )
}