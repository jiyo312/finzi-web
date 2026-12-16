// Where the API runs. Signing in is a full-page redirect to the API, which sends the user to
// Google and back, so this must be an address the browser can open. The Vite proxy is not
// used, because it only forwards /api and the auth routes are at /auth.
// Set VITE_API_URL to change it; it falls back to the local API.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000"

export function googleLoginUrl() {
  return `${API_URL}/auth/google`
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
    response = await fetch(`${API_URL}/auth/logout`, {
      method: "POST",
      credentials: "include",
    })
  } catch {
    throw new Error("Can't reach the server. Please try again.")
  }
  if (!response.ok) throw new Error("Couldn't sign out. Please try again.")
}
