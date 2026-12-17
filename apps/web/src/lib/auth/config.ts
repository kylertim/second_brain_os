import "server-only"

export function getAppUrl(): URL {
  const value = process.env.APP_URL

  if (!value) {
    throw new Error("APP_URL is not configured")
  }

  return new URL(value)
}