import {
  ArrowDownRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  PiggyBank,
  Plus,
  Wallet,
  type LucideIcon,
} from "lucide-react"
import { useCallback, useState } from "react"
import { Link } from "react-router"

import { DataState } from "@/app/layout/DataState"
import { ListRow } from "@/app/layout/MobileList"
import { PageHeader } from "@/app/layout/PageHeader"
import { Button, buttonVariants } from "@/shared/components/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/card"
import { FIELD_CLASS } from "@/shared/components/form-field"
import { categoryIcon } from "@/features/categories/icons"
import { MonthPicker } from "@/features/dashboard/components/MonthPicker"
import { SpendingChart } from "@/features/dashboard/components/SpendingChart"
import { getMonthlySummary, type CurrencySummary } from "@/features/dashboard/service/api"
import { listTransactions, type Transaction } from "@/features/receipts/service/api"
import { AddTransactionForm } from "@/features/transactions/components/AddTransactionForm"
import { formatDate, formatMoney } from "@/shared/lib/format"
import { useAsyncList } from "@/shared/lib/useAsyncList"
import { cn } from "@/shared/lib/utils"

const RECENT_COUNT = 5
// The years the API accepts for the monthly summary
const MIN_YEAR = 2000
const MAX_YEAR = 2100

// Defined outside the component so the hook doesn't reload on every render
const loadRecent = () => listTransactions(RECENT_COUNT)

type StatCardProps = {
  label: string
  value: string
  icon: LucideIcon
  // Colors of the icon circle
  iconClassName: string
}

// One of the four totals at the top: a label, an icon and the amount as a large number
function StatCard({ label, value, icon: Icon, iconClassName }: StatCardProps) {
  return (
    <Card className="gap-3 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span
          aria-hidden
          className={cn("flex size-9 items-center justify-center rounded-full", iconClassName)}
        >
          <Icon className="size-4.5" />
        </span>
      </div>
      <p className="text-xl font-bold tracking-tight tabular-nums [overflow-wrap:anywhere] sm:text-2xl">
        {value}
      </p>
    </Card>
  )
}

// How a transaction's amount is shown: income in green with a plus, savings in blue
function signedAmount(t: Transaction) {
  const money = formatMoney(t.total_amount, t.currency_symbol)
  if (t.category_type === "income") return { text: `+${money}`, className: "text-emerald-600" }
  if (t.category_type === "savings") return { text: money, className: "text-blue-600" }
  return { text: `-${money}`, className: "" }
}

export function DashboardPage() {
  // The month shown; starts on the current one
  const [month, setMonth] = useState(() => {
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth() + 1 }
  })
  // The currency shown when the month has more than one; null means the first
  const [currencyCode, setCurrencyCode] = useState<string | null>(null)
  const [isAdding, setIsAdding] = useState(false)

  // The summary for the chosen month. useAsyncList loads lists, so the one summary is
  // wrapped in an array.
  const loadSummary = useCallback(
    () => getMonthlySummary(month.year, month.month).then((s) => [s]),
    [month]
  )
  const summary = useAsyncList(loadSummary)
  const recent = useAsyncList(loadRecent)

  const currencies = summary.items[0]?.currencies ?? []
  const current: CurrencySummary | undefined =
    currencies.find((c) => c.currency_code === currencyCode) ?? currencies[0]

  // Steps to the next or previous month, staying inside the years the API accepts
  function shiftMonth(delta: number) {
    setMonth(({ year, month: m }) => {
      const index = year * 12 + (m - 1) + delta
      const next = { year: Math.floor(index / 12), month: (index % 12) + 1 }
      return next.year < MIN_YEAR || next.year > MAX_YEAR ? { year, month: m } : next
    })
  }
  const atFirstMonth = month.year === MIN_YEAR && month.month === 1
  const atLastMonth = month.year === MAX_YEAR && month.month === 12

  const monthLabel = new Date(month.year, month.month - 1, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  })

  function reloadAll() {
    summary.reload()
    recent.reload()
  }

  const money = (value: string) => formatMoney(value, current?.currency_symbol)

  return (
    <>
      <PageHeader
        eyebrow="Your money"
        title="Dashboard"
        description="Where your money came from and where it went."
        action={
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => setIsAdding(true)}
              className="h-10 px-4 font-bold"
            >
              <Plus aria-hidden />
              Add transaction
            </Button>
            <Link
              to="/upload"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-10 bg-blue-600 px-4 font-bold text-white hover:bg-blue-700"
              )}
            >
              <Plus aria-hidden />
              Add receipt
            </Link>
          </div>
        }
      />

      {/* The month, and the currency when there is more than one */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Previous month"
            disabled={atFirstMonth}
            onClick={() => shiftMonth(-1)}
          >
            <ChevronLeft />
          </Button>
          <MonthPicker value={month} onChange={setMonth} minYear={MIN_YEAR} maxYear={MAX_YEAR} />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Next month"
            disabled={atLastMonth}
            onClick={() => shiftMonth(1)}
          >
            <ChevronRight />
          </Button>
        </div>
        {currencies.length > 1 && (
          <select
            aria-label="Currency"
            className={cn(FIELD_CLASS, "w-auto bg-white")}
            value={current?.currency_code}
            onChange={(e) => setCurrencyCode(e.target.value)}
          >
            {currencies.map((c) => (
              <option key={c.currency_code} value={c.currency_code}>
                {c.currency_code}
              </option>
            ))}
          </select>
        )}
      </div>

      <DataState
        isLoading={summary.isLoading}
        error={summary.error}
        isEmpty={!current}
        emptyMessage={`No transactions in ${monthLabel}. Add a receipt or a transaction to see your totals.`}
        onRetry={summary.reload}
      >
        {current && (
          <div className="grid gap-5">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
              <StatCard
                label="Income"
                value={money(current.income)}
                icon={ArrowUpRight}
                iconClassName="bg-emerald-100 text-emerald-700"
              />
              <StatCard
                label="Expenses"
                value={money(current.expenses)}
                icon={ArrowDownRight}
                iconClassName="bg-red-100 text-red-600"
              />
              <StatCard
                label="Remaining balance"
                value={money(current.balance)}
                icon={Wallet}
                iconClassName="bg-[#dbe9ff] text-[#1765df]"
              />
              <StatCard
                label="Savings"
                value={money(current.savings)}
                icon={PiggyBank}
                iconClassName="bg-violet-100 text-violet-700"
              />
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Spending by category</CardTitle>
              </CardHeader>
              <CardContent>
                <SpendingChart
                  categories={current.categories.filter((c) => c.category_type === "expense")}
                  currencySymbol={current.currency_symbol}
                />
              </CardContent>
            </Card>
          </div>
        )}
      </DataState>

      {/* The latest transactions of any month, so this shows even when the month is empty */}
      <section className="mt-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[15px] font-semibold">Recent transactions</h2>
          <Link to="/transactions" className="text-sm font-semibold text-blue-600 hover:underline">
            View all
          </Link>
        </div>
        <DataState
          isLoading={recent.isLoading}
          error={recent.error}
          isEmpty={recent.items.length === 0}
          emptyMessage="No transactions yet."
          onRetry={recent.reload}
        >
          <ul className="grid gap-3">
            {recent.items.map((t) => {
              const amount = signedAmount(t)
              return (
                <ListRow
                  key={t.id}
                  icon={categoryIcon(t.category_name)}
                  title={t.merchant}
                  subtitle={`${formatDate(t.transaction_date)} · ${t.category_name}`}
                  trailing={amount.text}
                  trailingClassName={amount.className}
                />
              )
            })}
          </ul>
        </DataState>
      </section>

      {isAdding && (
        <AddTransactionForm open onOpenChange={setIsAdding} onSaved={reloadAll} />
      )}
    </>
  )
}
