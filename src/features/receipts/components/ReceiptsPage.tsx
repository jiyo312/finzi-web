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
import { listReceipts, type ReceiptDetail, type ReceiptStatus } from "@/features/receipts/service/api"
import { formatAmount, formatDate, formatTimestamp } from "@/lib/format"
import { Link } from "@/lib/router"
import { cn } from "@/lib/utils"
import { useAsyncList } from "@/lib/useAsyncList"

// Defined outside the component so the hook doesn't reload on every render
const loadReceipts = () => listReceipts()

const STATUS_LABEL: Record<ReceiptStatus, string> = {
  uploaded: "Uploaded",
  extracted: "Text read",
  structured: "Processed",
  failed: "Failed",
}

export function ReceiptsPage() {
  const { items, isLoading, error, reload } = useAsyncList(loadReceipts)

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

      <Card className="p-0">
        <DataState
          isLoading={isLoading}
          error={error}
          isEmpty={items.length === 0}
          emptyMessage="No receipts yet. Upload one to get started."
          onRetry={reload}
        >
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
                    {receiptAmount(receipt)}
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

function receiptAmount(receipt: ReceiptDetail) {
  const total = receipt.extracted_data?.total_amount
  return typeof total === "number" || typeof total === "string" ? formatAmount(total) : "-"
}

function StatusPill({ status }: { status: ReceiptStatus }) {
  return (
    <span
      className={cn(
        "rounded-full px-2.5 py-1 text-[11px] font-bold",
        status === "structured" && "bg-[#eef4ff] text-[#3569b7]",
        status === "failed" && "bg-destructive/10 text-destructive",
        (status === "uploaded" || status === "extracted") && "bg-muted text-muted-foreground"
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  )
}
