import { Plus } from "lucide-react"

import { DataState } from "@/components/layout/DataState"
import { PageHeader } from "@/components/layout/PageHeader"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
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
          <div className="overflow-auto">
            <table className="w-full min-w-[600px] border-collapse">
              <thead>
                <tr>
                  <Th>Merchant</Th>
                  <Th>Date</Th>
                  <Th>Category</Th>
                  <Th className="text-right">Amount</Th>
                  <Th>Source</Th>
                </tr>
              </thead>
              <tbody>
                {items.map((transaction) => (
                  <tr key={transaction.id} className="border-b last:border-0">
                    <td className="px-[13px] py-[15px] text-[13px] font-medium">
                      {transaction.merchant}
                    </td>
                    <td className="px-[13px] py-[15px] text-[13px]">
                      {formatDate(transaction.transaction_date)}
                    </td>
                    <td className="px-[13px] py-[15px] text-[13px]">
                      {transaction.category_name}
                    </td>
                    <td className="px-[13px] py-[15px] text-right text-[13px] tabular-nums">
                      {formatAmount(transaction.total_amount)}
                    </td>
                    <td className="px-[13px] py-[15px] text-[13px]">
                      <span className="rounded-full bg-[#eef4ff] px-2.5 py-1 text-[11px] font-bold text-[#3569b7]">
                        Receipt
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DataState>
      </Card>
    </>
  )
}

function Th({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <th
      className={cn(
        "border-b px-[13px] py-[13px] text-left text-[11px] font-semibold text-[#8793a8] uppercase",
        className
      )}
    >
      {children}
    </th>
  )
}
