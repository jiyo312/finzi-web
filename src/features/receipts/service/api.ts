import type { Category } from "@/features/categories/service/api"

// Empty by default, so requests go to the page's own origin ("/api/...").
// In development the Vite proxy (vite.config.ts) forwards them to the API, which also
// works from other devices on the network. Set VITE_API_URL to call an API directly.
const API_URL = import.meta.env.VITE_API_URL ?? ""

export type UploadedReceipt = {
  id: string
  key: string
  filename: string
  content_type: string
  size: number
}

export type ReceiptStatus = "uploaded" | "extracted" | "structured" | "failed"

export type ReceiptDetail = {
  id: string
  key: string
  status: ReceiptStatus
  extracted_data: Record<string, unknown> | null
  created_at: string | null
}

export async function getReceipt(id: string): Promise<ReceiptDetail> {
  let response: Response
  try {
    response = await fetch(`${API_URL}/api/v1/receipts/${id}`)
  } catch {
    throw new Error("Can't reach the server. Please try again.")
  }

  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new Error(
      typeof error?.detail === "string" ? error.detail : "Couldn't load the receipt."
    )
  }

  return response.json()
}

// Receipts, newest first. The API returns at most `limit` (1 to 200) from `offset`.
export async function listReceipts(limit = 50, offset = 0): Promise<ReceiptDetail[]> {
  let response: Response
  try {
    response = await fetch(`${API_URL}/api/v1/receipts?limit=${limit}&offset=${offset}`)
  } catch {
    throw new Error("Can't reach the server. Please try again.")
  }

  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new Error(
      typeof error?.detail === "string" ? error.detail : "Couldn't load the receipts."
    )
  }

  return response.json()
}

// Transactions with their items, newest first
export async function listTransactions(limit = 50, offset = 0): Promise<Transaction[]> {
  let response: Response
  try {
    response = await fetch(`${API_URL}/api/v1/transactions?limit=${limit}&offset=${offset}`)
  } catch {
    throw new Error("Can't reach the server. Please try again.")
  }

  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new Error(
      typeof error?.detail === "string" ? error.detail : "Couldn't load the transactions."
    )
  }

  return response.json()
}

export type ReceiptExtraction = {
  id: string
  status: ReceiptStatus
  text: string
}

// Runs OCR and the LLM on the server; this can take several seconds
export async function extractReceipt(id: string): Promise<ReceiptExtraction> {
  let response: Response
  try {
    response = await fetch(`${API_URL}/api/v1/receipts/${id}/extract`, { method: "POST" })
  } catch {
    throw new Error("Can't reach the server. Please try again.")
  }

  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new Error(
      typeof error?.detail === "string" ? error.detail : "Extraction failed. Please try again."
    )
  }

  return response.json()
}

export type StructuredReceipt = {
  merchant: string
  transaction_date: string
  total_amount: number
  // quantity is null when the receipt doesn't print one; amount is the line total
  items: { name: string; quantity: number | null; amount: number }[]
}

export type ReceiptStructure = {
  id: string
  status: ReceiptStatus
  // null when structuring failed; error then holds the reason
  data: StructuredReceipt | null
  error: string | null
}

// Sends the saved OCR text to the LLM; a failed result comes back as status "failed"
export async function structureReceipt(id: string): Promise<ReceiptStructure> {
  let response: Response
  try {
    response = await fetch(`${API_URL}/api/v1/receipts/${id}/structure`, { method: "POST" })
  } catch {
    throw new Error("Can't reach the server. Please try again.")
  }

  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new Error(
      typeof error?.detail === "string" ? error.detail : "Structuring failed. Please try again."
    )
  }

  return response.json()
}

export type TransactionCreate = {
  receipt_id: string
  merchant: string
  // ISO date, "YYYY-MM-DD"
  transaction_date: string
  // quantity is optional; the API saves a missing one as 1 and derives the unit price
  items: { item_name: string; quantity: number | null; amount: number }[]
}

export type Transaction = {
  id: string
  receipt_id: string
  category_id: Category["id"]
  category_name: Category["name"]
  merchant: string
  transaction_date: string
  // Decimals arrive as strings; the server derives the total from the items
  total_amount: string
  items: {
    id: string
    item_name: string
    quantity: string
    unit_price: string
    amount: string
  }[]
}

export async function createTransaction(body: TransactionCreate): Promise<Transaction> {
  let response: Response
  try {
    response = await fetch(`${API_URL}/api/v1/transactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
  } catch {
    throw new Error("Can't reach the server. Please try again.")
  }

  if (!response.ok) {
    const error = await response.json().catch(() => null)
    // FastAPI validation errors (422) send a list in `detail`, not a string
    throw new Error(
      typeof error?.detail === "string" ? error.detail : "Couldn't save the transaction. Please try again."
    )
  }

  return response.json()
}

export async function uploadReceipt(file: File): Promise<UploadedReceipt> {
  const body = new FormData()
  body.append("file", file)

  let response: Response
  try {
    response = await fetch(`${API_URL}/api/v1/receipts`, { method: "POST", body })
  } catch {
    throw new Error("Can't reach the server. Please try again.")
  }

  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new Error(
      typeof error?.detail === "string" ? error.detail : "Upload failed. Please try again."
    )
  }

  return response.json()
}
