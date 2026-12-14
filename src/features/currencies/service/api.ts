// Empty by default, so requests go to the page's own origin ("/api/..."); see
// features/receipts/service/api.ts
const API_URL = import.meta.env.VITE_API_URL ?? ""

// A currency a transaction can be in. The API keeps them in the currencies table.
export type Currency = {
  id: string
  currency_code: string
  currency_name: string
  currency_symbol: string
}

// Every currency, sorted by code
export async function listCurrencies(): Promise<Currency[]> {
  let response: Response
  try {
    response = await fetch(`${API_URL}/api/v1/currencies`)
  } catch {
    throw new Error("Can't reach the server. Please try again.")
  }

  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new Error(
      typeof error?.detail === "string" ? error.detail : "Couldn't load the currencies."
    )
  }

  return response.json()
}
