// Empty by default, so requests go to the page's own origin ("/api/..."); see
// features/receipts/service/api.ts
const API_URL = import.meta.env.VITE_API_URL ?? ""

// The signed-in user, as the API knows them from the session cookie
export type CurrentUser = {
  id: string
  email: string | null
  name: string | null
}

// The API answered 401: there is no valid session
export class UnauthorizedError extends Error {}

export async function getCurrentUser(): Promise<CurrentUser> {
  let response: Response
  try {
    response = await fetch(`${API_URL}/api/v1/me`)
  } catch {
    throw new Error("Can't reach the server. Please try again.")
  }
  if (response.status === 401) throw new UnauthorizedError("Not signed in")
  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new Error(
      typeof error?.detail === "string" ? error.detail : "Couldn't load your account."
    )
  }
  return response.json()
}
