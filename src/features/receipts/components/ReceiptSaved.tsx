import { Check } from "lucide-react"

import { Button } from "@/shared/components/button"
import { Card, CardContent } from "@/shared/components/card"
import type { Transaction } from "@/features/receipts/service/api"
import { formatMoney } from "@/shared/lib/format"

type ReceiptSavedProps = {
  // The transaction the API saved
  transaction: Transaction
  // Called when the user wants to upload another receipt
  onDone: () => void
}

function formatQuantity(value: string) {
  return Number(value).toLocaleString(undefined, { maximumFractionDigits: 3 })
}

// Shown after the transaction is saved: a summary of what was stored
export function ReceiptSaved({ transaction, onDone }: ReceiptSavedProps) {
  return (
    // Narrow and centered (same width as the step indicator) so each item's name
    // stays close to its amount instead of stretching across the whole page
    <div className="mx-auto max-w-2xl space-y-5">
      <Card className="p-3">
        <CardContent className="px-3 py-6">
          <div className="flex items-center gap-6">
            <div className="flex size-20 flex-none items-center justify-center rounded-full border-[6px] border-emerald-500 text-emerald-600">
              <Check className="size-8" aria-hidden />
            </div>
            <div role="status">
              <h2 className="text-xl font-bold">Transaction saved</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Your receipt was added to your transactions.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="p-3">
        <CardContent className="px-3 py-3">
          <h2 className="mb-4 text-base font-semibold">Saved details</h2>
          <dl className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold text-muted-foreground">Merchant</dt>
              <dd className="text-sm font-semibold">{transaction.merchant}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-muted-foreground">
                Transaction date
              </dt>
              <dd className="text-sm font-semibold">{transaction.transaction_date}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-muted-foreground">Category</dt>
              <dd className="text-sm font-semibold">{transaction.category_name}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-muted-foreground">Currency</dt>
              <dd className="text-sm font-semibold">
                {transaction.currency_symbol} {transaction.currency_code}
              </dd>
            </div>
          </dl>

          <ul className="mt-5 divide-y text-sm">
            {transaction.items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-4 py-2">
                <span>
                  <span className="text-muted-foreground">
                    {formatQuantity(item.quantity)} ×
                  </span>{" "}
                  {item.item_name}
                </span>
                <span className="tabular-nums">
                  {formatMoney(item.amount, transaction.currency_symbol)}
                </span>
              </li>
            ))}
            <li className="flex items-center justify-between gap-4 py-2 font-semibold">
              <span>Total</span>
              <span className="tabular-nums">
                {formatMoney(transaction.total_amount, transaction.currency_symbol)}
              </span>
            </li>
          </ul>

          <div className="mt-6 flex justify-end">
            <Button
              type="button"
              size="lg"
              className="bg-blue-600 font-semibold text-white hover:bg-blue-700"
              onClick={onDone}
            >
              Upload another receipt
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
