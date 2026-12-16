// Empty by default, so requests go to the page's own origin ("/api/..."); see
// features/receipts/service/api.ts
const API_URL = import.meta.env.VITE_API_URL ?? ""

// income and savings are entered by hand; receipts are always an expense
export type CategoryType = "income" | "expense" | "savings"

// One of the user's own categories. New users start with a default set, which they can
// change. The description tells the AI when to use the category.
export type Category = {
  id: string
  name: string
  type: CategoryType
  description: string
}

export type CategoryInput = Omit<Category, "id">

export const CATEGORY_TYPE_LABELS: Record<CategoryType, string> = {
  income: "Income",
  expense: "Expense",
  savings: "Savings",
}

// Sends a request and turns a failure into an Error with the API's message, if it sent one
async function request<T>(path: string, init: RequestInit, fallback: string): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, init)
  } catch {
    throw new Error("Can't reach the server. Please try again.")
  }
  if (!response.ok) {
    const error = await response.json().catch(() => null)
    // FastAPI validation errors (422) send a list in `detail`, not a string
    throw new Error(typeof error?.detail === "string" ? error.detail : fallback)
  }
  // DELETE answers 204 with no body
  return (response.status === 204 ? undefined : await response.json()) as T
}

const JSON_HEADERS = { "Content-Type": "application/json" }

// The user's categories, sorted by name
export function listCategories(): Promise<Category[]> {
  return request("/api/v1/categories", {}, "Couldn't load the categories.")
}

export function createCategory(body: CategoryInput): Promise<Category> {
  return request(
    "/api/v1/categories",
    { method: "POST", headers: JSON_HEADERS, body: JSON.stringify(body) },
    "Couldn't add the category. Please try again."
  )
}

// Replaces the name, type and description
export function updateCategory(id: string, body: CategoryInput): Promise<Category> {
  return request(
    `/api/v1/categories/${id}`,
    { method: "PUT", headers: JSON_HEADERS, body: JSON.stringify(body) },
    "Couldn't save the category. Please try again."
  )
}

// Fails with the API's message when transactions still use the category
export function deleteCategory(id: string): Promise<void> {
  return request(
    `/api/v1/categories/${id}`,
    { method: "DELETE" },
    "Couldn't delete the category. Please try again."
  )
}
