import type { Category } from "@/features/categories/service/api"

// Empty by default, so requests go to the page's own origin ("/api/..."); see
// features/receipts/service/api.ts
const API_URL = import.meta.env.VITE_API_URL ?? ""

// Decimals arrive as strings, like the transaction amounts
export type CategoryTotal = {
  category_id: Category["id"]
  category_name: Category["name"]
  category_type: Category["type"]
  total: string
}

// One month's totals in one currency. The API never adds different currencies together.
export type CurrencySummary = {
  currency_code: string
  currency_symbol: string
  income: string
  expenses: string
  savings: string
  // income - expenses - savings
  balance: string
  categories: CategoryTotal[]
}

export type MonthlySummary = {
  year: number
  month: number
  // One entry per currency with transactions that month; empty if there are none
  currencies: CurrencySummary[]
}

// month is 1 to 12
export async function getMonthlySummary(year: number, month: number): Promise<MonthlySummary> {
  let response: Response
  try {
    response = await fetch(
      `${API_URL}/api/v1/analytics/monthly-summary?year=${year}&month=${month}`
    )
  } catch {
    throw new Error("Can't reach the server. Please try again.")
  }
  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new Error(
      typeof error?.detail === "string" ? error.detail : "Couldn't load the summary."
    )
  }
  return response.json()
}
