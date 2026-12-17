"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { getAppUrl } from "@/lib/auth/config"
import { createClient } from "@/lib/supabase/server"

export async function signUp(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim()
  const password = String(formData.get("password") ?? "")

  if (!email || !password) {
    redirect("/signup?error=missing_fields")
  }

  if (password.length < 8) {
    redirect("/signup?error=password_too_short")
  }

  const supabase = await createClient()

  const confirmationUrl = new URL("/auth/confirm", getAppUrl())

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: confirmationUrl.toString(),
    },
  })

  if (error) {
    console.error("Signup failed:", error.message)

    // Keep the browser-facing response generic.
    redirect("/signup?error=signup_failed")
  }

  redirect("/login?message=check_email")
}

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim()
  const password = String(formData.get("password") ?? "")

  if (!email || !password) {
    redirect("/login?error=missing_fields")
  }

  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    redirect("/login?error=invalid_credentials")
  }

  revalidatePath("/", "layout")
  redirect("/account")
}

export async function signOut() {
  const supabase = await createClient()

  const { error } = await supabase.auth.signOut()

  if (error) {
    redirect("/account?error=logout_failed")
  }

  revalidatePath("/", "layout")
  redirect("/login")
}