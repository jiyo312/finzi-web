import { API_URLS } from "@/configuration/api-urls"

export function googleLoginUrl() {
  return API_URLS.auth.google
}

// Leaves the app for the API's /auth/google, which redirects to Google. After the user
// signs in, the API redirects back to the app.
export function startGoogleLogin() {
  window.location.href = googleLoginUrl()
}

// Ends the session on the API, which also clears the session cookie. The API is called at
// its own address, like the login, because the Vite proxy only forwards /api.
export async function logout(): Promise<void> {
  let response: Response
  try {
    response = await fetch(API_URLS.auth.logout, {
      method: "POST",
      credentials: "include",
    })
  } catch {
    throw new Error("Can't reach the server. Please try again.")
  }
  if (!response.ok) throw new Error("Couldn't sign out. Please try again.")
}
