import { listIdeas } from "@/lib/ideas/server"

import { IdeaForm } from "./idea-form"
import { IdeaItem } from "./idea-item"

export default async function IdeasPage() {
  const result = await listIdeas()

  return (
    <main className="mx-auto max-w-3xl space-y-8 p-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold">
          Idea Inbox
        </h1>

        <p>
          Capture an idea now and come back to it later.
        </p>
      </header>

      <section
        aria-labelledby="new-idea-heading"
        className="space-y-4"
      >
        <h2
          id="new-idea-heading"
          className="text-xl font-semibold"
        >
          New idea
        </h2>

        <IdeaForm />
      </section>

      <section
        aria-labelledby="saved-ideas-heading"
        className="space-y-4"
      >
        <h2
          id="saved-ideas-heading"
          className="text-xl font-semibold"
        >
          Saved ideas
        </h2>

        {!result.ok ? (
          <div
            role="alert"
            className="rounded-md border p-4"
          >
            <p>{result.message}</p>
          </div>
        ) : result.ideas.length === 0 ? (
          <div
            role="status"
            className="rounded-md border p-4"
          >
            <p>No ideas yet.</p>
            <p>Your saved ideas will appear here.</p>
          </div>
        ) : (
          <ul className="space-y-4">
            {result.ideas.map((idea) => (
              <li
                key={idea.id}
                className="rounded-md border p-4"
              >
                <IdeaItem idea={idea} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}