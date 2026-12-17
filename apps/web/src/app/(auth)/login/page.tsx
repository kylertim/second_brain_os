import Link from "next/link"

import { signIn } from "@/lib/auth/actions"

type LoginPageProps = {
  searchParams: Promise<{
    error?: string
    message?: string
  }>
}

export default async function LoginPage({
  searchParams,
}: LoginPageProps) {
  const params = await searchParams

  const errorMessage =
    params.error === "missing_fields"
      ? "Enter your email and password."
      : params.error === "invalid_credentials"
        ? "Invalid email or password."
        : params.error === "confirmation_failed"
          ? "That confirmation link is invalid or has expired."
          : null

  const successMessage =
    params.message === "check_email"
      ? "Check your email and confirm your account before logging in."
      : null

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-6">
      <h1 className="text-2xl font-semibold">Log in</h1>

      {successMessage ? (
        <p className="mt-4 rounded-md border p-3">{successMessage}</p>
      ) : null}

      {errorMessage ? (
        <p className="mt-4 rounded-md border p-3">{errorMessage}</p>
      ) : null}

      <form action={signIn} className="mt-6 flex flex-col gap-4">
        <label className="flex flex-col gap-2">
          <span>Email</span>
          <input
            className="rounded-md border px-3 py-2"
            name="email"
            type="email"
            autoComplete="email"
            required
          />
        </label>

        <label className="flex flex-col gap-2">
          <span>Password</span>
          <input
            className="rounded-md border px-3 py-2"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </label>

        <button
          className="rounded-md border px-4 py-2"
          type="submit"
        >
          Log in
        </button>
      </form>

      <p className="mt-6">
        Don&apos;t have an account?{" "}
        <Link className="underline" href="/signup">
          Sign up
        </Link>
      </p>
    </main>
  )
}