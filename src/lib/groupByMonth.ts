export type Month = { key: string; label: string }
export type MonthGroup<T> = { key: string; label: string; items: T[] }

const MONTH_FORMAT: Intl.DateTimeFormatOptions = { month: "long", year: "numeric" }

// Items without a date go in one group at the end
const UNDATED: Month = { key: "undated", label: "No date" }

function monthKey(year: number, month: number) {
  return `${year}-${String(month).padStart(2, "0")}`
}

// "2026-12-10" -> { key: "2026-12", label: "December 2026" }
export function monthOfDate(isoDate: string): Month | null {
  const [year, month] = isoDate.split("-").map(Number)
  if (!year || !month) return null
  return {
    key: monthKey(year, month),
    label: new Date(year, month - 1, 1).toLocaleDateString("en-US", MONTH_FORMAT),
  }
}

// A timestamp from the API, such as a receipt's created_at, in the user's time zone
export function monthOfTimestamp(timestamp: string | null): Month | null {
  if (!timestamp) return null
  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return null
  return {
    key: monthKey(date.getFullYear(), date.getMonth() + 1),
    label: date.toLocaleDateString("en-US", MONTH_FORMAT),
  }
}

// Groups items by month, keeping the order they came in (the API sends newest first)
export function groupByMonth<T>(
  items: T[],
  monthOf: (item: T) => Month | null
): MonthGroup<T>[] {
  const groups = new Map<string, MonthGroup<T>>()
  for (const item of items) {
    const month = monthOf(item) ?? UNDATED
    let group = groups.get(month.key)
    if (!group) {
      group = { ...month, items: [] }
      groups.set(month.key, group)
    }
    group.items.push(item)
  }
  // Array sort is stable, so only the undated group moves
  return [...groups.values()].sort(
    (a, b) => Number(a.key === UNDATED.key) - Number(b.key === UNDATED.key)
  )
}
