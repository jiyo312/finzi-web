import { useState } from "react"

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
import {
  CATEGORY_TYPE_LABELS,
  createCategory,
  updateCategory,
  type Category,
  type CategoryInput,
  type CategoryType,
} from "@/features/categories/service/api"

const EMPTY: CategoryInput = { name: "", type: "expense", description: "" }

type CategoryFormProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  // The category being edited, or null to add a new one
  category: Category | null
  // Called with the saved category, so the page can reload its list
  onSaved: (category: Category) => void
}

// A side panel for adding or editing a category. Mount it with a key per category, so
// the fields start from that category's values.
export function CategoryForm({ open, onOpenChange, category, onSaved }: CategoryFormProps) {
  const [values, setValues] = useState<CategoryInput>(
    category ? { name: category.name, type: category.type, description: category.description } : EMPTY
  )
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const canSave = values.name.trim() !== "" && values.description.trim() !== "" && !isSaving

  async function save(event: React.FormEvent) {
    event.preventDefault()
    if (!canSave) return
    setIsSaving(true)
    setError(null)
    try {
      const saved = category
        ? await updateCategory(category.id, values)
        : await createCategory(values)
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
            <SheetTitle>{category ? "Edit category" : "Add category"}</SheetTitle>
            <SheetDescription>
              The AI reads the description to decide which expense category fits a receipt.
            </SheetDescription>
          </SheetHeader>

          <div className="grid gap-4 px-4">
            <FormField label="Name" htmlFor="category-name">
              <Input
                id="category-name"
                maxLength={100}
                required
                value={values.name}
                onChange={(e) => setValues({ ...values, name: e.target.value })}
              />
            </FormField>

            <FormField
              label="Type"
              htmlFor="category-type"
              hint="Receipts are always saved as expenses. Income and savings are added by hand."
            >
              <select
                id="category-type"
                className={FIELD_CLASS}
                value={values.type}
                onChange={(e) => setValues({ ...values, type: e.target.value as CategoryType })}
              >
                {Object.entries(CATEGORY_TYPE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField
              label="Description for the AI"
              htmlFor="category-description"
              hint="Say what belongs here, with examples, and what belongs in a similar category instead."
            >
              <textarea
                id="category-description"
                className={`${FIELD_CLASS} min-h-28 resize-y`}
                maxLength={1000}
                required
                value={values.description}
                onChange={(e) => setValues({ ...values, description: e.target.value })}
              />
            </FormField>

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
          </div>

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
