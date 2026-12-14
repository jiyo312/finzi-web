import { Plus } from "lucide-react"

import { DataState } from "@/components/layout/DataState"
import { PageHeader } from "@/components/layout/PageHeader"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { listTransactions } from "@/features/receipts/service/api"
import { formatAmount, formatDate } from "@/lib/format"
import { Link } from "@/lib/router"
import { cn } from "@/lib/utils"
import { useAsyncList } from "@/lib/useAsyncList"

// Defined outside the component so the hook doesn't reload on every render
const loadTransactions = () => listTransactions()

export function TransactionsPage() {
  const { items, isLoading, error, reload } = useAsyncList(loadTransactions)

  return (
    <>
      <PageHeader
        eyebrow="Your money"
        title="Transactions"
        description="A complete record of your spending."
        action={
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
        }
      />

      <Card className="p-0">
        <DataState
          isLoading={isLoading}
          error={error}
          isEmpty={items.length === 0}
          emptyMessage="No transactions yet. Add a receipt to create your first one."
          onRetry={reload}
        >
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
                    {formatAmount(transaction.total_amount)}
                  </TableCell>
                  <TableCell className="py-4 pr-4">
                    <span className="rounded-full bg-[#eef4ff] px-2.5 py-1 text-[11px] font-bold text-[#3569b7]">
                      Receipt
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DataState>
      </Card>
    </>
  )
}
