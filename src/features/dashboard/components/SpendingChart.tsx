import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts"

import type { CategoryTotal } from "@/features/dashboard/service/api"
import { formatMoney } from "@/shared/lib/format"

// One color per slice, reused in the legend. More categories than colors wrap around.
const COLORS = [
  "#2563eb",
  "#f97316",
  "#10b981",
  "#a855f7",
  "#ef4444",
  "#eab308",
  "#06b6d4",
  "#ec4899",
  "#64748b",
  "#84cc16",
]

type SpendingChartProps = {
  // The month's expense categories, largest first
  categories: CategoryTotal[]
  currencySymbol: string
}

// A pie chart of the month's spending by category, with a legend that lists each
// category's amount and share, so the numbers are readable without hovering
export function SpendingChart({ categories, currencySymbol }: SpendingChartProps) {
  const data = categories.map((c) => ({ name: c.category_name, value: Number(c.total) }))
  const total = data.reduce((sum, d) => sum + d.value, 0)

  if (total === 0) {
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        No spending this month yet.
      </p>
    )
  }

  return (
    <div className="grid items-center gap-6 sm:grid-cols-[minmax(0,14rem)_1fr]">
      {/* The chart is decoration for sighted users; the legend below has the same data */}
      <div className="mx-auto aspect-square w-full max-w-56" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="55%"
              outerRadius="100%"
              paddingAngle={1}
              stroke="none"
              isAnimationActive={false}
            >
              {data.map((d, i) => (
                <Cell key={d.name} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => formatMoney(Number(value), currencySymbol)} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <ul className="grid gap-2.5">
        {data.map((d, i) => (
          <li key={d.name} className="flex items-center gap-3 text-sm">
            <span
              aria-hidden
              className="size-3 flex-none rounded-full"
              style={{ backgroundColor: COLORS[i % COLORS.length] }}
            />
            <span className="min-w-0 flex-1 font-medium [overflow-wrap:anywhere]">{d.name}</span>
            <span className="text-muted-foreground tabular-nums">
              {Math.round((d.value / total) * 100)}%
            </span>
            <span className="w-28 text-right font-semibold tabular-nums">
              {formatMoney(d.value, currencySymbol)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
