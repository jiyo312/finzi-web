import { API_URLS } from "@/configuration/api-urls"

// The signed-in user, as the API knows them from the session cookie
export type CurrentUser = {
  id: string
  email: string | null
  name: string | null
  // Code of the user's default currency, such as "PHP"
  default_currency: string
}

// The API answered 401: there is no valid session
export class UnauthorizedError extends Error {}

export async function getCurrentUser(): Promise<CurrentUser> {
  let response: Response
  try {
    response = await fetch(API_URLS.me)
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

// Changes the default currency; the API answers with the updated user
export async function updateDefaultCurrency(code: string): Promise<CurrentUser> {
  let response: Response
  try {
    response = await fetch(API_URLS.me, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ default_currency: code }),
    })
  } catch {
    throw new Error("Can't reach the server. Please try again.")
  }
  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new Error(
      typeof error?.detail === "string" ? error.detail : "Couldn't save the default currency."
    )
  }
  return response.json()
}

// Deletes the signed-in user, all their data and their receipt files. This can't be undone;
// the API also clears the session cookie.
export async function deleteAccount(): Promise<void> {
  let response: Response
  try {
    response = await fetch(API_URLS.me, { method: "DELETE" })
  } catch {
    throw new Error("Can't reach the server. Please try again.")
  }
  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new Error(
      typeof error?.detail === "string" ? error.detail : "Couldn't delete your account."
    )
  }
}
