import { createContext, useContext, useEffect, useState } from "react"
import { FileText } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { ZoomableImage } from "@/features/receipts/components/ZoomableImage"
import type { StructuredReceipt } from "@/features/receipts/service/api"

// The form keeps amounts as text so partly typed numbers like "12." stay editable
type FormValues = {
  merchant: string
  transactionDate: string
  totalAmount: string
  // An empty quantity means the receipt printed none
  items: { name: string; quantity: string; amount: string }[]
}

type ItemField = "name" | "quantity" | "amount"

type ReviewContextValue = {
  file: File
  values: FormValues
  setField: (field: "merchant" | "transactionDate" | "totalAmount", value: string) => void
  updateItem: (index: number, field: ItemField, value: string) => void
  submit: () => void
  cancel: () => void
  isSaving: boolean
  error: string | null
}

const ReviewContext = createContext<ReviewContextValue | null>(null)

function useReview() {
  const context = useContext(ReviewContext)
  if (!context) throw new Error("ReceiptReview parts must be used inside <ReceiptReview>")
  return context
}

function toFormValues(data: StructuredReceipt): FormValues {
  return {
    merchant: data.merchant,
    transactionDate: data.transaction_date,
    totalAmount: String(data.total_amount),
    items: data.items.map((item) => ({
      name: item.name,
      quantity: item.quantity === null ? "" : String(item.quantity),
      amount: String(item.amount),
    })),
  }
}

function toNumber(value: string) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

type ReceiptReviewProps = {
  // The uploaded receipt, shown by <ReceiptReview.Preview>
  file: File
  // The structured fields the form starts with
  data: StructuredReceipt
  // Called with the edited values when the user confirms
  onConfirm: (values: StructuredReceipt) => void
  // Called when the user discards the review
  onCancel: () => void
  // True while the confirmed values are being saved; disables the buttons
  isSaving?: boolean
  // Save error shown above the buttons; null or omitted means no error
  error?: string | null
  className?: string
  children: React.ReactNode
}

// Root: owns the form state and shares it with the parts below through context.
// Compose it with Preview and Details (and their parts) in any layout.
function Root({
  file,
  data,
  onConfirm,
  onCancel,
  isSaving = false,
  error = null,
  className,
  children,
}: ReceiptReviewProps) {
  const [values, setValues] = useState<FormValues>(() => toFormValues(data))

  const context: ReviewContextValue = {
    file,
    values,
    setField: (field, value) => setValues((current) => ({ ...current, [field]: value })),
    updateItem: (index, field, value) =>
      setValues((current) => ({
        ...current,
        items: current.items.map((item, i) =>
          i === index ? { ...item, [field]: value } : item
        ),
      })),
    submit: () =>
      onConfirm({
        merchant: values.merchant.trim(),
        transaction_date: values.transactionDate,
        total_amount: toNumber(values.totalAmount),
        items: values.items.map((item) => ({
          name: item.name.trim(),
          // An empty quantity stays null so the API can handle it
          quantity: item.quantity.trim() === "" ? null : toNumber(item.quantity),
          amount: toNumber(item.amount),
        })),
      }),
    cancel: onCancel,
    isSaving,
    error,
  }

  return (
    <ReviewContext.Provider value={context}>
      <div className={cn("grid gap-5 md:grid-cols-[1fr_1.3fr]", className)}>{children}</div>
    </ReviewContext.Provider>
  )
}

// The uploaded receipt, zoomable when it is an image
function Preview() {
  const { file } = useReview()
  const isImage = file.type.startsWith("image/")
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  // Show the uploaded image and release the URL on unmount
  useEffect(() => {
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  return (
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
  )
}

// The card and <form> around the fields; submitting it confirms the review
function Details({ children }: { children: React.ReactNode }) {
  const { submit } = useReview()

  function handleSubmit(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault()
    submit()
  }

  return (
    <Card className="p-3">
      <CardContent className="px-3 py-3">
        <form onSubmit={handleSubmit} className="space-y-5">
          {children}
        </form>
      </CardContent>
    </Card>
  )
}

function Title({ children }: { children: React.ReactNode }) {
  return <h2 className="text-base font-semibold">{children}</h2>
}

// Merchant and date (the total is in Items, under the last item)
function Fields() {
  const { values, setField } = useReview()

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Merchant" htmlFor="merchant">
        <Input
          id="merchant"
          value={values.merchant}
          onChange={(e) => setField("merchant", e.target.value)}
          required
        />
      </Field>
      <Field label="Transaction date" htmlFor="transaction-date">
        <Input
          id="transaction-date"
          type="date"
          value={values.transactionDate}
          onChange={(e) => setField("transactionDate", e.target.value)}
          required
        />
      </Field>
    </div>
  )
}

// The editable line items, with the total under the last item
function Items() {
  const { values, updateItem, setField } = useReview()

  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold">Extracted items</h3>
      <div className="grid grid-cols-[5rem_1fr_8rem] gap-x-3 gap-y-2">
        <span className="text-xs font-semibold text-muted-foreground uppercase">Qty</span>
        <span className="text-xs font-semibold text-muted-foreground uppercase">Item</span>
        <span className="text-xs font-semibold text-muted-foreground uppercase">Amount</span>
        {values.items.map((item, index) => (
          <ItemRow
            key={index}
            index={index}
            name={item.name}
            quantity={item.quantity}
            amount={item.amount}
            onChange={updateItem}
          />
        ))}
        {values.items.length === 0 && (
          <p className="col-span-3 text-sm text-muted-foreground">No items were found.</p>
        )}

        {/* Total row: the label sits under Qty and Item, the input under Amount */}
        <label
          htmlFor="total-amount"
          className="col-span-2 self-center border-t pt-2 text-right text-xs font-semibold text-muted-foreground uppercase"
        >
          Total amount
        </label>
        <div className="border-t pt-2">
          <Input
            id="total-amount"
            type="number"
            step="0.01"
            min="0"
            value={values.totalAmount}
            onChange={(e) => setField("totalAmount", e.target.value)}
            required
          />
        </div>
      </div>
    </div>
  )
}

// Cancel and confirm buttons
function Actions() {
  const { cancel, isSaving, error } = useReview()

  return (
    <div className="space-y-3 pt-2">
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex items-center justify-between">
        <Button type="button" variant="outline" disabled={isSaving} onClick={cancel}>
          Cancel
        </Button>
        <Button
          type="submit"
          size="lg"
          disabled={isSaving}
          className="bg-blue-600 font-semibold text-white hover:bg-blue-700"
        >
          {isSaving ? "Saving..." : "Confirm & save transaction"}
        </Button>
      </div>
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
  quantity,
  amount,
  onChange,
}: {
  index: number
  name: string
  quantity: string
  amount: string
  onChange: (index: number, field: ItemField, value: string) => void
}) {
  return (
    <>
      <Input
        aria-label={`Item ${index + 1} quantity`}
        type="number"
        step="any"
        min="0.001"
        placeholder="1"
        value={quantity}
        onChange={(e) => onChange(index, "quantity", e.target.value)}
      />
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

export const ReceiptReview = Object.assign(Root, {
  Preview,
  Details,
  Title,
  Fields,
  Items,
  Actions,
})
