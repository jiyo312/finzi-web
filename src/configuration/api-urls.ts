// Every address the web app calls on the API, in one place. The services in each feature
// import API_URLS and never write a path themselves.

// Base address for the JSON API. Empty by default, so requests go to the page's own origin.
// In development the Vite proxy (vite.config.ts) forwards them to the API, which also works
// from other devices on the network. Set VITE_API_URL to call an API directly.
const API_URL: string = import.meta.env.VITE_API_URL ?? ""

// Base address for the sign-in routes. Signing in is a full-page redirect to the API, which
// sends the user to Google and back, so this must be an address the browser can open. Set
// VITE_API_URL to change it; it falls back to the local API.
const AUTH_API_URL: string = import.meta.env.VITE_API_URL || "http://localhost:8000"

// The path every JSON API route starts with. A 401 on a URL containing it means the session
// is gone (see shared/lib/unauthorized.ts).
export const API_V1_PATH = "/api/v1"

const API = `${API_URL}${API_V1_PATH}`

// limit and offset page a list
const page = (limit: number, offset: number) => `limit=${limit}&offset=${offset}`

// A path the API returned, such as a download link, as an address the browser can call
export const apiPathUrl = (path: string) => `${API_URL}${path}`

export const API_URLS = {
  auth: {
    // Full-page redirects and cookie changes, so these use the sign-in base address
    google: `${AUTH_API_URL}/auth/google`,
    logout: `${AUTH_API_URL}/auth/logout`,
  },
  me: `${API}/me`,
  currencies: `${API}/currencies`,
  categories: {
    list: `${API}/categories`,
    item: (id: string) => `${API}/categories/${id}`,
  },
  receipts: {
    list: (limit: number, offset: number) => `${API}/receipts?${page(limit, offset)}`,
    upload: `${API}/receipts`,
    item: (id: string) => `${API}/receipts/${id}`,
    extract: (id: string) => `${API}/receipts/${id}/extract`,
    structure: (id: string) => `${API}/receipts/${id}/structure`,
  },
  conversations: {
    // GET lists the user's conversations, POST creates one
    list: `${API}/conversations`,
    // PATCH changes the title, DELETE removes the conversation and its messages
    item: (id: string) => `${API}/conversations/${id}`,
    // GET reads what was said, POST sends a message and returns Finzi's answer
    messages: (id: string) => `${API}/conversations/${id}/messages`,
  },
  transactions: {
    list: (limit: number, offset: number) => `${API}/transactions?${page(limit, offset)}`,
    create: `${API}/transactions`,
  },
}
