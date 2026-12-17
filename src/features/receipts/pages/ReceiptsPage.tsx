import { CircleCheck, Clock, Plus, ReceiptText, TriangleAlert, type LucideIcon } from "lucide-react"
import { useMemo } from "react"

import { DataState } from "@/app/layout/DataState"
import { ListRow, MonthSection } from "@/app/layout/MobileList"
import { PageHeader } from "@/app/layout/PageHeader"
import { buttonVariants } from "@/shared/components/button"
import { Card } from "@/shared/components/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/table"
import { listCurrencies } from "@/features/currencies/service/api"
import { listReceipts, type ReceiptDetail, type ReceiptStatus } from "@/features/receipts/service/api"
import { formatDate, formatMoney, formatTimestamp } from "@/shared/lib/format"
import { groupByMonth, monthOfTimestamp } from "@/shared/lib/groupByMonth"
import { Link } from "react-router"
import { cn } from "@/shared/lib/utils"
import { useAsyncList } from "@/shared/lib/useAsyncList"

// Defined outside the component so the hook doesn't reload on every render
const loadReceipts = () => listReceipts()
const loadCurrencies = () => listCurrencies()

const STATUS_LABEL: Record<ReceiptStatus, string> = {
  uploaded: "Uploaded",
  extracted: "Text read",
  structured: "Processed",
  failed: "Failed",
}

// The icon of a receipt's row on tablets and phones, and its color
const STATUS_ICON: Record<ReceiptStatus, LucideIcon> = {
  uploaded: ReceiptText,
  extracted: Clock,
  structured: CircleCheck,
  failed: TriangleAlert,
}

const STATUS_ICON_CLASS: Record<ReceiptStatus, string | undefined> = {
  uploaded: "bg-muted text-muted-foreground",
  extracted: "bg-muted text-muted-foreground",
  structured: undefined,
  failed: "bg-destructive/10 text-destructive",
}

export function ReceiptsPage() {
  const { items, isLoading, error, reload } = useAsyncList(loadReceipts)
  // The symbols come from a second request. If it fails, amounts show the currency code.
  const { items: currencies } = useAsyncList(loadCurrencies)
  const symbols = useMemo(
    () => new Map(currencies.map((c) => [c.currency_code, c.currency_symbol])),
    [currencies]
  )

  // Used on tablets and phones, where the list is split under month headings
  const groups = useMemo(
    () => groupByMonth(items, (r) => monthOfTimestamp(r.created_at)),
    [items]
  )

  return (
    <>
      <PageHeader
        eyebrow="Your documents"
        title="Receipts"
        description="Uploaded receipts and their extraction status."
        action={
          <Link
            to="/upload"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-10 bg-blue-600 px-4 font-bold text-white hover:bg-blue-700"
            )}
          >
            <Plus aria-hidden />
            Upload receipt
          </Link>
        }
      />

      <DataState
        isLoading={isLoading}
        error={error}
        isEmpty={items.length === 0}
        emptyMessage="No receipts yet. Upload one to get started."
        onRetry={reload}
      >
        {/* Desktop (lg and up): one table. Below lg, the rows grouped by month. */}
        <Card className="hidden p-0 lg:flex">
          <Table className="min-w-[600px]">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-4 text-[11px] font-semibold text-[#8793a8] uppercase">
                  Receipt
                </TableHead>
                <TableHead className="text-[11px] font-semibold text-[#8793a8] uppercase">
                  Uploaded
                </TableHead>
                <TableHead className="text-[11px] font-semibold text-[#8793a8] uppercase">
                  Status
                </TableHead>
                <TableHead className="pr-4 text-right text-[11px] font-semibold text-[#8793a8] uppercase">
                  Amount
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((receipt) => (
                <TableRow key={receipt.id}>
                  <TableCell className="px-4 py-4 font-medium">
                    {receiptTitle(receipt)}
                  </TableCell>
                  <TableCell className="py-4">{formatTimestamp(receipt.created_at)}</TableCell>
                  <TableCell className="py-4">
                    <StatusPill status={receipt.status} />
                  </TableCell>
                  <TableCell className="py-4 pr-4 text-right tabular-nums">
                    {receiptAmount(receipt, symbols)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>

        <div className="mx-auto max-w-2xl lg:hidden">
          {groups.map((group) => (
            <MonthSection key={group.key} label={group.label}>
              {group.items.map((receipt) => (
                <ListRow
                  key={receipt.id}
                  icon={STATUS_ICON[receipt.status]}
                  iconClassName={STATUS_ICON_CLASS[receipt.status]}
                  title={receiptTitle(receipt)}
                  subtitle={`${formatTimestamp(receipt.created_at)} · ${STATUS_LABEL[receipt.status]}`}
                  trailing={receiptAmount(receipt, symbols)}
                />
              ))}
            </MonthSection>
          ))}
        </div>
      </DataState>
    </>
  )
}

// extracted_data is set once the receipt is structured. Before that, only the stored
// file name is known, so show a short id instead.
function receiptTitle(receipt: ReceiptDetail) {
  const data = receipt.extracted_data
  const merchant = typeof data?.merchant === "string" ? data.merchant : null
  const date = typeof data?.transaction_date === "string" ? data.transaction_date : null
  if (merchant && date) return `${merchant} · ${formatDate(date)}`
  if (merchant) return merchant
  return `Receipt ${receipt.id.slice(0, 8)}`
}

// The symbol of the receipt's currency. extracted_data only holds the code, so the symbol
// is looked up in the currencies from the API. If it isn't there (or the currencies
// haven't loaded), the code is shown instead. Receipts structured before currencies
// existed have no code, so only the amount is shown.
function receiptAmount(receipt: ReceiptDetail, symbols: Map<string, string>) {
  const data = receipt.extracted_data
  const total = data?.total_amount
  if (typeof total !== "number" && typeof total !== "string") return "-"
  const code = typeof data?.currency_code === "string" ? data.currency_code : null
  return formatMoney(total, code ? (symbols.get(code) ?? code) : null)
}

function StatusPill({ status }: { status: ReceiptStatus }) {
  return (
    <span
      className={cn(
        "inline-block self-start rounded-full px-2.5 py-1 text-[11px] font-bold",
        status === "structured" && "bg-[#eef4ff] text-[#3569b7]",
        status === "failed" && "bg-destructive/10 text-destructive",
        (status === "uploaded" || status === "extracted") && "bg-muted text-muted-foreground"
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  )
}
