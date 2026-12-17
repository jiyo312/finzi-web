import { useEffect, useState } from "react"

import { Button } from "@/shared/components/button"
import { FIELD_CLASS, FormField } from "@/shared/components/form-field"
import { Input } from "@/shared/components/input"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/shared/components/sheet"
import { listCategories, type Category } from "@/features/categories/service/api"
import { listCurrencies, type Currency } from "@/features/currencies/service/api"
import { createTransaction, type Transaction } from "@/features/receipts/service/api"
import { useCurrentUser } from "@/features/users/useCurrentUser"

// Today as "YYYY-MM-DD" in the user's time zone, for the date field
function today() {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

const TYPE_GROUPS = [
  { type: "income", label: "Income" },
  { type: "expense", label: "Expenses" },
  { type: "savings", label: "Savings" },
] as const

type AddTransactionFormProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  // Called with the saved transaction, so the page can reload
  onSaved: (transaction: Transaction) => void
}

// A side panel for a transaction without a receipt, such as a salary or a transfer into
// savings. The user picks the category, so the AI is not used.
export function AddTransactionForm({ open, onOpenChange, onSaved }: AddTransactionFormProps) {
  const defaultCurrency = useCurrentUser().user.default_currency
  const [categories, setCategories] = useState<Category[]>([])
  const [currencies, setCurrencies] = useState<Currency[]>([])
  const [loadError, setLoadError] = useState<string | null>(null)

  const [categoryId, setCategoryId] = useState("")
  const [description, setDescription] = useState("")
  const [amount, setAmount] = useState("")
  const [date, setDate] = useState(today)
  const [currencyId, setCurrencyId] = useState("")

  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  // Load the choices once; start on the first category and the user's default currency
  useEffect(() => {
    let cancelled = false
    Promise.all([listCategories(), listCurrencies()])
      .then(([loadedCategories, loadedCurrencies]) => {
        if (cancelled) return
        setCategories(loadedCategories)
        setCurrencies(loadedCurrencies)
        setCategoryId(loadedCategories[0]?.id ?? "")
        const preferred = defaultCurrency
        setCurrencyId(
          (loadedCurrencies.find((c) => c.currency_code === preferred) ?? loadedCurrencies[0])
            ?.id ?? ""
        )
      })
      .catch((e) => {
        if (!cancelled) setLoadError(e instanceof Error ? e.message : "Couldn't load the form.")
      })
    return () => {
      cancelled = true
    }
  }, [defaultCurrency])

  const amountNumber = Number(amount)
  const canSave =
    categoryId !== "" &&
    currencyId !== "" &&
    description.trim() !== "" &&
    amount !== "" &&
    Number.isFinite(amountNumber) &&
    amountNumber > 0 &&
    date !== "" &&
    !isSaving

  async function save(event: React.FormEvent) {
    event.preventDefault()
    if (!canSave) return
    setIsSaving(true)
    setError(null)
    try {
      const name = description.trim()
      // A manual transaction is one item with the full amount
      const saved = await createTransaction({
        category_id: categoryId,
        currency_id: currencyId,
        currency_inference_reason: "Entered by hand",
        merchant: name,
        transaction_date: date,
        items: [{ item_name: name, quantity: null, amount: Number(amountNumber.toFixed(2)) }],
      })
      onSaved(saved)
      onOpenChange(false)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md">
        <form onSubmit={save} className="flex h-full flex-col">
          <SheetHeader>
            <SheetTitle>Add transaction</SheetTitle>
            <SheetDescription>
              For money without a receipt, such as your salary or a transfer into savings.
            </SheetDescription>
          </SheetHeader>

          {loadError ? (
            <p role="alert" className="px-4 text-sm text-destructive">
              {loadError}
            </p>
          ) : (
            <div className="grid gap-4 px-4">
              <FormField label="Category" htmlFor="transaction-category">
                <select
                  id="transaction-category"
                  className={FIELD_CLASS}
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                >
                  {TYPE_GROUPS.map(({ type, label }) => {
                    const group = categories.filter((c) => c.type === type)
                    if (group.length === 0) return null
                    return (
                      <optgroup key={type} label={label}>
                        {group.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </optgroup>
                    )
                  })}
                </select>
              </FormField>

              <FormField label="Description" htmlFor="transaction-description">
                <Input
                  id="transaction-description"
                  placeholder="For example, March salary"
                  maxLength={255}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </FormField>

              <div className="grid grid-cols-[1fr_7rem] gap-3">
                <FormField label="Amount" htmlFor="transaction-amount">
                  <Input
                    id="transaction-amount"
                    type="number"
                    inputMode="decimal"
                    min="0.01"
                    step="0.01"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </FormField>
                <FormField label="Currency" htmlFor="transaction-currency">
                  <select
                    id="transaction-currency"
                    className={FIELD_CLASS}
                    value={currencyId}
                    onChange={(e) => setCurrencyId(e.target.value)}
                  >
                    {currencies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.currency_code}
                      </option>
                    ))}
                  </select>
                </FormField>
              </div>

              <FormField label="Date" htmlFor="transaction-date">
                <Input
                  id="transaction-date"
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </FormField>

              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
            </div>
          )}

          <SheetFooter>
            <Button
              type="submit"
              size="lg"
              disabled={!canSave}
              className="bg-blue-600 font-semibold text-white hover:bg-blue-700"
            >
              {isSaving ? "Saving…" : "Save"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
