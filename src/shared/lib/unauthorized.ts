import { API_V1_PATH } from "@/configuration/api-urls"

// Tells the app when the API says the session is gone (401), from any request, so the
// user can be sent to the login page without every API client handling it.
const UNAUTHORIZED_EVENT = "finzi:unauthorized"

// Wraps window.fetch once. A 401 from the API (/api/v1/...) fires the event below.
export function installUnauthorizedNotifier() {
  const originalFetch = window.fetch.bind(window)
  window.fetch = async (input, init) => {
    const response = await originalFetch(input, init)
    if (response.status === 401) {
      const url =
        typeof input === "string" ? input : input instanceof URL ? input.href : input.url
      if (url.includes(`${API_V1_PATH}/`)) window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
    }
    return response
  }
}

// Calls `callback` on each 401. Returns the function that stops listening.
export function onUnauthorized(callback: () => void): () => void {
  window.addEventListener(UNAUTHORIZED_EVENT, callback)
  return () => window.removeEventListener(UNAUTHORIZED_EVENT, callback)
}
