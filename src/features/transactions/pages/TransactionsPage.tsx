import { Plus } from "lucide-react"
import { useMemo, useState } from "react"

import { DataState } from "@/app/layout/DataState"
import { ListRow, MonthSection } from "@/app/layout/MobileList"
import { PageHeader } from "@/app/layout/PageHeader"
import { Button, buttonVariants } from "@/shared/components/button"
import { Card } from "@/shared/components/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/table"
import { categoryIcon } from "@/features/categories/icons"
import { listTransactions } from "@/features/receipts/service/api"
import { AddTransactionForm } from "@/features/transactions/components/AddTransactionForm"
import { formatDate, formatMoney } from "@/shared/lib/format"
import { groupByMonth, monthOfDate } from "@/shared/lib/groupByMonth"
import { Link } from "react-router"
import { cn } from "@/shared/lib/utils"
import { useAsyncList } from "@/shared/lib/useAsyncList"

// Defined outside the component so the hook doesn't reload on every render
const loadTransactions = () => listTransactions()

export function TransactionsPage() {
  const { items, isLoading, error, reload } = useAsyncList(loadTransactions)
  const [isAdding, setIsAdding] = useState(false)

  // Used on tablets and phones, where the list is split under month headings
  const groups = useMemo(
    () => groupByMonth(items, (t) => monthOfDate(t.transaction_date)),
    [items]
  )

  return (
    <>
      <PageHeader
        eyebrow="Your money"
        title="Transactions"
        description="A complete record of your spending."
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

      {isAdding && <AddTransactionForm open onOpenChange={setIsAdding} onSaved={reload} />}

      <DataState
        isLoading={isLoading}
        error={error}
        isEmpty={items.length === 0}
        emptyMessage="No transactions yet. Add a receipt to create your first one."
        onRetry={reload}
      >
        {/* Desktop (lg and up): one table. Below lg, the rows grouped by month. */}
        <Card className="hidden p-0 lg:flex">
          <Table className="min-w-[600px]">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-4 text-[11px] font-semibold text-[#8793a8] uppercase">
                  Merchant
                </TableHead>
                <TableHead className="text-[11px] font-semibold text-[#8793a8] uppercase">
                  Date
                </TableHead>
                <TableHead className="text-[11px] font-semibold text-[#8793a8] uppercase">
                  Category
                </TableHead>
                <TableHead className="text-right text-[11px] font-semibold text-[#8793a8] uppercase">
                  Amount
                </TableHead>
                <TableHead className="pr-4 text-[11px] font-semibold text-[#8793a8] uppercase">
                  Source
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell className="px-4 py-4 font-medium">
                    {transaction.merchant}
                  </TableCell>
                  <TableCell className="py-4">
                    {formatDate(transaction.transaction_date)}
                  </TableCell>
                  <TableCell className="py-4">{transaction.category_name}</TableCell>
                  <TableCell className="py-4 text-right tabular-nums">
                    {formatMoney(transaction.total_amount, transaction.currency_symbol)}
                  </TableCell>
                  <TableCell className="py-4 pr-4">
                    <span className="inline-block rounded-full bg-[#eef4ff] px-2.5 py-1 text-[11px] font-bold text-[#3569b7]">
                      {transaction.receipt_id ? "Receipt" : "Manual"}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>

        <div className="mx-auto max-w-2xl lg:hidden">
          {groups.map((group) => (
            <MonthSection key={group.key} label={group.label}>
              {group.items.map((transaction) => (
                <ListRow
                  key={transaction.id}
                  icon={categoryIcon(transaction.category_name)}
                  title={transaction.merchant}
                  subtitle={`${formatDate(transaction.transaction_date)} · ${transaction.category_name}`}
                  trailing={formatMoney(transaction.total_amount, transaction.currency_symbol)}
                />
              ))}
            </MonthSection>
          ))}
        </div>
      </DataState>
    </>
  )
}
