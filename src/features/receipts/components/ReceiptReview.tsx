import { useEffect, useState } from "react"
import { FileText } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ZoomableImage } from "@/features/receipts/components/ZoomableImage"
import type { StructuredReceipt } from "@/features/receipts/service/api"

type ReceiptReviewProps = {
  // The uploaded receipt, shown next to the form
  file: File
  // The structured fields the form starts with
  data: StructuredReceipt
  // Called with the edited values when the user confirms
  onConfirm: (values: StructuredReceipt) => void
  // Called when the user discards the review
  onCancel: () => void
}

// The form keeps amounts as text so partly typed numbers like "12." stay editable
type FormValues = {
  merchant: string
  transactionDate: string
  totalAmount: string
  items: { name: string; amount: string }[]
}

function toFormValues(data: StructuredReceipt): FormValues {
  return {
    merchant: data.merchant,
    transactionDate: data.transaction_date,
    totalAmount: String(data.total_amount),
    items: data.items.map((item) => ({ name: item.name, amount: String(item.amount) })),
  }
}

function toNumber(value: string) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

export function ReceiptReview({ file, data, onConfirm, onCancel }: ReceiptReviewProps) {
  const [values, setValues] = useState<FormValues>(() => toFormValues(data))
  const isImage = file.type.startsWith("image/")
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  // Show the uploaded image next to the form and release the URL on unmount
  useEffect(() => {
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  function updateItem(index: number, field: "name" | "amount", value: string) {
    setValues((current) => ({
      ...current,
      items: current.items.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    }))
  }

  function handleSubmit(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault()
    onConfirm({
      merchant: values.merchant.trim(),
      transaction_date: values.transactionDate,
      total_amount: toNumber(values.totalAmount),
      items: values.items.map((item) => ({
        name: item.name.trim(),
        amount: toNumber(item.amount),
      })),
    })
  }

  return (
    <div className="grid gap-5 md:grid-cols-[1fr_1.3fr]">
      <Card className="p-3">
        <CardContent className="px-3 py-3">
          <h2 className="mb-4 text-base font-semibold">Receipt preview</h2>
          {previewUrl && isImage ? (
            <>
              <ZoomableImage
                src={previewUrl}
                alt={`Preview of ${file.name}`}
                className="h-96"
              />
              <p className="mt-3 text-xs text-muted-foreground">
                Use the buttons, pinch, or Ctrl/⌘ + scroll to zoom. Drag to move around,
                and double-click to zoom in or out.
              </p>
            </>
          ) : (
            <div className="flex h-96 flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border bg-muted/40 text-sm text-muted-foreground">
              <FileText className="size-8" aria-hidden />
              {file.name}
            </div>
          )}
          <p className="mt-1 text-xs text-muted-foreground">
            Original uploaded file is retained with this receipt.
          </p>
        </CardContent>
      </Card>

      <Card className="p-3">
        <CardContent className="px-3 py-3">
          <form onSubmit={handleSubmit} className="space-y-5">
            <h2 className="text-base font-semibold">Transaction details</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Merchant" htmlFor="merchant">
                <Input
                  id="merchant"
                  value={values.merchant}
                  onChange={(e) => setValues({ ...values, merchant: e.target.value })}
                  required
                />
              </Field>
              <Field label="Transaction date" htmlFor="transaction-date">
                <Input
                  id="transaction-date"
                  type="date"
                  value={values.transactionDate}
                  onChange={(e) => setValues({ ...values, transactionDate: e.target.value })}
                  required
                />
              </Field>
              <Field label="Total amount" htmlFor="total-amount">
                <Input
                  id="total-amount"
                  type="number"
                  step="0.01"
                  min="0"
                  value={values.totalAmount}
                  onChange={(e) => setValues({ ...values, totalAmount: e.target.value })}
                  required
                />
              </Field>
            </div>

            <div>
              <h3 className="mb-2 text-sm font-semibold">Extracted items</h3>
              <div className="grid grid-cols-[1fr_8rem] gap-x-3 gap-y-2">
                <span className="text-xs font-semibold text-muted-foreground uppercase">
                  Item
                </span>
                <span className="text-xs font-semibold text-muted-foreground uppercase">
                  Amount
                </span>
                {values.items.map((item, index) => (
                  <ItemRow
                    key={index}
                    index={index}
                    name={item.name}
                    amount={item.amount}
                    onChange={updateItem}
                  />
                ))}
              </div>
              {values.items.length === 0 && (
                <p className="text-sm text-muted-foreground">No items were found.</p>
              )}
            </div>

            <div className="flex items-center justify-between pt-2">
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
              <Button
                type="submit"
                size="lg"
                className="bg-blue-600 font-semibold text-white hover:bg-blue-700"
              >
                Confirm &amp; save transaction
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string
  htmlFor: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1">
      <label htmlFor={htmlFor} className="text-xs font-semibold text-muted-foreground">
        {label}
      </label>
      {children}
    </div>
  )
}

function ItemRow({
  index,
  name,
  amount,
  onChange,
}: {
  index: number
  name: string
  amount: string
  onChange: (index: number, field: "name" | "amount", value: string) => void
}) {
  return (
    <>
      <Input
        aria-label={`Item ${index + 1} name`}
        value={name}
        onChange={(e) => onChange(index, "name", e.target.value)}
        required
      />
      <Input
        aria-label={`Item ${index + 1} amount`}
        type="number"
        step="0.01"
        min="0"
        value={amount}
        onChange={(e) => onChange(index, "amount", e.target.value)}
        required
      />
    </>
  )
}
