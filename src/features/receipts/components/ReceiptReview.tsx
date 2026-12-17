import { createContext, useContext, useEffect, useState } from "react"
import { FileText } from "lucide-react"

import { Button } from "@/shared/components/button"
import { Card, CardContent } from "@/shared/components/card"
import { Input } from "@/shared/components/input"
import { cn } from "@/shared/lib/utils"
import { CategorySelect } from "@/features/categories/components/CategorySelect"
import { listCategories } from "@/features/categories/service/api"
import { CurrencySelect } from "@/features/currencies/components/CurrencySelect"
import { listCurrencies, type Currency } from "@/features/currencies/service/api"
import { ZoomableImage } from "@/features/receipts/components/ZoomableImage"
import type { Category } from "@/features/categories/service/api"
import type { ReviewedReceipt, StructuredReceipt } from "@/features/receipts/service/api"
import { useAsyncList } from "@/shared/lib/useAsyncList"

// Defined outside the component so the hook doesn't reload on every render
const loadCurrencies = () => listCurrencies()
const loadCategories = () => listCategories()

// The form keeps amounts as text so partly typed numbers like "12." stay editable
type FormValues = {
  merchant: string
  transactionDate: string
  totalAmount: string
  // One currency for the whole receipt; the code of one of the currencies from the API
  currencyCode: string
  // The id of the chosen category, or "" when none was suggested and none is picked yet
  categoryId: string
  // An empty quantity means the receipt printed none
  items: { name: string; quantity: string; amount: string }[]
}

type ItemField = "name" | "quantity" | "amount"

type ReviewContextValue = {
  file: File
  values: FormValues
  setField: (
    field: "merchant" | "transactionDate" | "totalAmount" | "currencyCode" | "categoryId",
    value: string
  ) => void
  updateItem: (index: number, field: ItemField, value: string) => void
  submit: () => void
  cancel: () => void
  isSaving: boolean
  error: string | null
  // The currencies to choose from, loaded from the API
  currencies: Currency[]
  currenciesLoading: boolean
  currenciesError: string | null
  reloadCurrencies: () => void
  // The symbol of the chosen currency, shown beside each amount; empty until it is known
  currencySymbol: string
  // How the currency was found: the API's reason, or a note that the user changed it
  currencyReason: string
  // The expense categories to choose from, loaded from the API
  categories: Category[]
  categoriesLoading: boolean
  categoriesError: string | null
  reloadCategories: () => void
  // How the category was picked: the AI's reason, or a note that the user changed it
  categoryReason: string
  // False until the chosen currency and category are known, because the save needs their ids
  canSubmit: boolean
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
    currencyCode: data.currency_code,
    categoryId: data.category_id ?? "",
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
  // Called with the edited values, and the id of the chosen currency, when the user confirms
  onConfirm: (values: ReviewedReceipt) => void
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
  const {
    items: currencies,
    isLoading: currenciesLoading,
    error: currenciesError,
    reload: reloadCurrencies,
  } = useAsyncList(loadCurrencies)

  const currency = currencies.find((c) => c.currency_code === values.currencyCode)
  // The API's reason, unless the user picked another currency than the one it chose
  const currencyReason =
    values.currencyCode === data.currency_code
      ? data.currency_inference_reason
      : `Changed by you from ${data.currency_code} to ${values.currencyCode}`

  const {
    items: allCategories,
    isLoading: categoriesLoading,
    error: categoriesError,
    reload: reloadCategories,
  } = useAsyncList(loadCategories)
  // A receipt is always an expense, so only expense categories are offered
  const categories = allCategories.filter((c) => c.type === "expense")
  const category = categories.find((c) => c.id === values.categoryId)
  // The AI's reason, unless the user picked another category than the one it chose
  const suggestedId = data.category_id ?? ""
  let categoryReason: string
  if (values.categoryId === suggestedId) {
    categoryReason =
      data.category_inference_reason ?? "No category could be suggested, so please choose one."
  } else if (suggestedId === "") {
    categoryReason = "Chosen by you"
  } else {
    categoryReason = `Changed by you from ${data.category_name ?? "the suggestion"} to ${category?.name ?? "another category"}`
  }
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
    submit: () => {
      // The save needs the currency's id, so wait until the currencies have loaded
      if (!currency || !category) return
      onConfirm({
        merchant: values.merchant.trim(),
        transaction_date: values.transactionDate,
        total_amount: toNumber(values.totalAmount),
        currency_code: currency.currency_code,
        currency_id: currency.id,
        category_id: category.id,
        category_name: category.name,
        category_inference_reason: categoryReason.slice(0, 500),
        // The API accepts at most 500 characters
        currency_inference_reason: currencyReason.slice(0, 500),
        items: values.items.map((item) => ({
          name: item.name.trim(),
          // An empty quantity stays null so the API can handle it
          quantity: item.quantity.trim() === "" ? null : toNumber(item.quantity),
          amount: toNumber(item.amount),
        })),
      })
    },
    cancel: onCancel,
    isSaving,
    error,
    currencies,
    currenciesLoading,
    currenciesError,
    reloadCurrencies,
    currencySymbol: currency?.currency_symbol ?? "",
    currencyReason,
    categories,
    categoriesLoading,
    categoriesError,
    reloadCategories,
    categoryReason,
    canSubmit: currency !== undefined && category !== undefined,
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

// The one place to change the currency. The choice applies to every amount in the
// receipt, and the symbols beside the amounts follow it.
function Currency() {
  const {
    values,
    setField,
    currencies,
    currenciesLoading,
    currenciesError,
    reloadCurrencies,
    currencyReason,
  } = useReview()

  return (
    <div className="space-y-1">
      <label htmlFor="currency" className="text-xs font-semibold text-muted-foreground">
        Currency
      </label>
      {currenciesError ? (
        <div className="flex items-center gap-3">
          <p role="alert" className="text-sm text-destructive">
            {currenciesError}
          </p>
          <Button type="button" variant="outline" onClick={reloadCurrencies}>
            Try again
          </Button>
        </div>
      ) : (
        <CurrencySelect
          id="currency"
          aria-label="Currency"
          className="h-9 w-full sm:w-56"
          currencies={currencies}
          value={values.currencyCode}
          disabled={currenciesLoading}
          onChange={(code) => setField("currencyCode", code)}
        />
      )}
      {/* How the currency was found, so the user can check it before saving */}
      <p className="text-xs text-muted-foreground">{currencyReason}</p>
    </div>
  )
}

// The category the AI picked, with its reason, and a dropdown to change it
function CategoryField() {
  const {
    values,
    setField,
    categories,
    categoriesLoading,
    categoriesError,
    reloadCategories,
    categoryReason,
  } = useReview()
  return (
    <div className="space-y-1">
      <label htmlFor="category" className="text-xs font-semibold text-muted-foreground">
        Category
      </label>
      {categoriesError ? (
        <div className="flex items-center gap-3">
          <p role="alert" className="text-sm text-destructive">
            {categoriesError}
          </p>
          <Button type="button" variant="outline" onClick={reloadCategories}>
            Try again
          </Button>
        </div>
      ) : (
        <CategorySelect
          id="category"
          aria-label="Category"
          className="h-9 w-full sm:w-56"
          categories={categories}
          value={values.categoryId}
          disabled={categoriesLoading}
          onChange={(id) => setField("categoryId", id)}
        />
      )}
      {!categoriesError && !categoriesLoading && categories.length === 0 && (
        <p role="alert" className="text-xs text-destructive">
          You have no expense categories. Add one on the Categories page first.
        </p>
      )}
      {/* Why the AI picked it, so the user can check it before saving */}
      <p className="text-xs text-muted-foreground">{categoryReason}</p>
    </div>
  )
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
  const { values, updateItem, setField, currencySymbol } = useReview()

  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold">Extracted items</h3>
      <div className="grid grid-cols-[5rem_1fr_9rem] gap-x-3 gap-y-2">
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
            symbol={currencySymbol}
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
          <AmountInput
            id="total-amount"
            symbol={currencySymbol}
            value={values.totalAmount}
            onChange={(value) => setField("totalAmount", value)}
          />
        </div>
      </div>
    </div>
  )
}

// Cancel and confirm buttons
function Actions() {
  const { cancel, isSaving, error, canSubmit } = useReview()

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
          disabled={isSaving || !canSubmit}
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
  symbol,
  onChange,
}: {
  index: number
  name: string
  quantity: string
  amount: string
  symbol: string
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
      <AmountInput
        aria-label={`Item ${index + 1} amount`}
        symbol={symbol}
        value={amount}
        onChange={(value) => onChange(index, "amount", value)}
      />
    </>
  )
}

// An amount field with the currency symbol in front of it. The symbol is not editable;
// the currency is changed in one place, with <ReceiptReview.Currency>.
function AmountInput({
  symbol,
  value,
  onChange,
  id,
  "aria-label": ariaLabel,
}: {
  symbol: string
  value: string
  onChange: (value: string) => void
  id?: string
  "aria-label"?: string
}) {
  return (
    <div className="relative">
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-2.5 flex min-w-4 items-center text-sm text-muted-foreground"
      >
        {symbol}
      </span>
      <Input
        id={id}
        aria-label={ariaLabel}
        type="number"
        step="0.01"
        min="0"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
        // Leave room for the symbol; a longer one such as S$ needs more
        style={{ paddingLeft: `${Math.max(symbol.length, 1) * 0.6 + 1.25}rem` }}
      />
    </div>
  )
}

export const ReceiptReview = Object.assign(Root, {
  Preview,
  Details,
  Title,
  Fields,
  Category: CategoryField,
  Currency,
  Items,
  Actions,
})
