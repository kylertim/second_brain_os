import { requireUser } from "@/lib/auth/server"

export default async function AuthenticatedLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  await requireUser()

  return children
}