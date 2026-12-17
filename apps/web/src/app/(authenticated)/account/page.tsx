import { signOut } from "@/lib/auth/actions"
import { requireUser } from "@/lib/auth/server"

export default async function AccountPage() {
  const user = await requireUser()

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center p-6">
      <h1 className="text-2xl font-semibold">Authenticated</h1>

      <p className="mt-4">
        You are signed in.
      </p>

      <p className="mt-2 text-sm">
        User ID: {user.id}
      </p>

      <form action={signOut} className="mt-6">
        <button
          className="rounded-md border px-4 py-2"
          type="submit"
        >
          Log out
        </button>
      </form>
    </main>
  )
}