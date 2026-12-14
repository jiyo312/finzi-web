// The API sends decimals as strings (transactions) or numbers (extracted data)
export function formatAmount(value: string | number) {
  const number = Number(value)
  if (!Number.isFinite(number)) return "-"
  return number.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

// An amount with its currency symbol in front: "₱721.44", "S$12.00". A symbol that ends
// in a letter in any alphabet (a currency code, or "Kč", "zł", "лв") gets a space:
// "CHF 12.00". Without a symbol, only the amount is shown.
export function formatMoney(value: string | number, symbol?: string | null) {
  const amount = formatAmount(value)
  if (!symbol || amount === "-") return amount
  return `${symbol}${/\p{L}$/u.test(symbol) ? " " : ""}${amount}`
}

// "2026-12-10" -> "Dec 10, 2026". Built from the parts, not new Date("2026-12-10"),
// which is read as UTC and can show the previous day in time zones behind UTC.
export function formatDate(isoDate: string) {
  const [year, month, day] = isoDate.split("-").map(Number)
  if (!year || !month || !day) return isoDate
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  })
}

// A timestamp from the API, such as a receipt's created_at, as a date
export function formatTimestamp(timestamp: string | null) {
  if (!timestamp) return "-"
  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return "-"
  return date.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" })
}
