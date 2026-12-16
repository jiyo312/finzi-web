import { Pencil, Plus, Trash2 } from "lucide-react"
import { useState } from "react"

import { DataState } from "@/components/layout/DataState"
import { PageHeader } from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { CategoryForm } from "@/features/categories/components/CategoryForm"
import { categoryIcon } from "@/features/categories/icons"
import {
  deleteCategory,
  listCategories,
  type Category,
  type CategoryType,
} from "@/features/categories/service/api"
import { useAsyncList } from "@/lib/useAsyncList"

// Defined outside the component so the hook doesn't reload on every render
const loadCategories = () => listCategories()

// The order and headings of the three groups
const GROUPS: { type: CategoryType; title: string }[] = [
  { type: "income", title: "Income" },
  { type: "expense", title: "Expenses" },
  { type: "savings", title: "Savings" },
]

// Which panel is open: none, a new category, or an existing one
type Editing = { category: Category | null } | null

export function CategoriesPage() {
  const { items, isLoading, error, reload } = useAsyncList(loadCategories)
  const [editing, setEditing] = useState<Editing>(null)
  // A failed delete, shown above the list, for example when transactions use the category
  const [deleteError, setDeleteError] = useState<string | null>(null)

  async function remove(category: Category) {
    if (!window.confirm(`Delete the category "${category.name}"?`)) return
    setDeleteError(null)
    try {
      await deleteCategory(category.id)
      reload()
    } catch (e) {
      setDeleteError(e instanceof Error ? e.message : "Couldn't delete the category.")
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Your money"
        title="Categories"
        description="Sort your income, spending and savings your way."
        action={
          <Button
            type="button"
            size="lg"
            onClick={() => setEditing({ category: null })}
            className="h-10 bg-blue-600 px-4 font-bold text-white hover:bg-blue-700"
          >
            <Plus aria-hidden />
            Add category
          </Button>
        }
      />

      {deleteError && (
        <p role="alert" className="mb-4 text-sm text-destructive">
          {deleteError}
        </p>
      )}

      <DataState
        isLoading={isLoading}
        error={error}
        isEmpty={items.length === 0}
        emptyMessage="No categories yet. Add one to start sorting your transactions."
        onRetry={reload}
      >
        <div className="grid gap-8">
          {GROUPS.map(({ type, title }) => {
            const group = items.filter((c) => c.type === type)
            if (group.length === 0) return null
            return (
              <section key={type}>
                <h2 className="mb-3 text-[15px] font-semibold">{title}</h2>
                <ul className="grid gap-3 md:grid-cols-2">
                  {group.map((category) => {
                    const Icon = categoryIcon(category.name)
                    return (
                      <li key={category.id}>
                        <Card className="h-full flex-row items-start gap-3.5 p-4">
                          <span
                            aria-hidden
                            className="flex size-10 flex-none items-center justify-center rounded-full bg-[#dbe9ff] text-[#1765df]"
                          >
                            <Icon className="size-5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold">{category.name}</p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {category.description}
                            </p>
                          </div>
                          <div className="flex flex-none gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Edit ${category.name}`}
                              onClick={() => setEditing({ category })}
                            >
                              <Pencil />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Delete ${category.name}`}
                              onClick={() => remove(category)}
                            >
                              <Trash2 />
                            </Button>
                          </div>
                        </Card>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )
          })}
        </div>
      </DataState>

      {editing && (
        <CategoryForm
          // A new key per category, so the fields start from its values
          key={editing.category?.id ?? "new"}
          open
          onOpenChange={(open) => !open && setEditing(null)}
          category={editing.category}
          onSaved={reload}
        />
      )}
    </>
  )
}
