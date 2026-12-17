import Link from "next/link"

import { signUp } from "@/lib/auth/actions"

type SignupPageProps = {
  searchParams: Promise<{
    error?: string
  }>
}

export default async function SignupPage({
  searchParams,
}: SignupPageProps) {
  const params = await searchParams

    const errorMessage =
    params.error === "missing_fields"
        ? "Enter your email and password."
        : params.error === "password_too_short"
        ? "Password must be at least 8 characters."
        : params.error === "signup_failed"
            ? "Unable to create your account. Please try again."
            : null

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-6">
      <h1 className="text-2xl font-semibold">Create account</h1>

      {errorMessage ? (
        <p className="mt-4 rounded-md border p-3">{errorMessage}</p>
      ) : null}

      <form action={signUp} className="mt-6 flex flex-col gap-4">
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
            autoComplete="new-password"
            minLength={8}
            required
          />
        </label>

        <button
          className="rounded-md border px-4 py-2"
          type="submit"
        >
          Sign up
        </button>
      </form>

      <p className="mt-6">
        Already have an account?{" "}
        <Link className="underline" href="/login">
          Log in
        </Link>
      </p>
    </main>
  )
}