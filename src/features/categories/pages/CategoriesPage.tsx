import { Pencil, Plus, Trash2 } from "lucide-react"
import { useState } from "react"

import { DataState } from "@/app/layout/DataState"
import { PageHeader } from "@/app/layout/PageHeader"
import { Button } from "@/shared/components/button"
import { Card } from "@/shared/components/card"
import { ConfirmDialog } from "@/shared/components/confirm-dialog"
import { useToast } from "@/shared/components/use-toast"
import { CategoryForm } from "@/features/categories/components/CategoryForm"
import { categoryIcon } from "@/features/categories/icons"
import {
  deleteCategory,
  listCategories,
  type Category,
  type CategoryType,
} from "@/features/categories/service/api"
import { useAsyncList } from "@/shared/lib/useAsyncList"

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

// The category shown in the delete confirmation: its icon, name and description
function DeletingCategory({ category }: { category: Category }) {
  const Icon = categoryIcon(category.name)
  return (
    <div className="flex items-start gap-3">
      <span
        aria-hidden
        className="flex size-10 flex-none items-center justify-center rounded-full bg-[#dbe9ff] text-[#1765df]"
      >
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 text-left">
        <p className="font-semibold">{category.name}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{category.description}</p>
      </div>
    </div>
  )
}

export function CategoriesPage() {
  const { items, isLoading, error, reload } = useAsyncList(loadCategories)
  const [editing, setEditing] = useState<Editing>(null)
  const toast = useToast()
  // The category waiting for the user to confirm its deletion
  const [deleting, setDeleting] = useState<Category | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  // A failed delete, shown inside the dialog, for example when transactions use the category
  const [deleteError, setDeleteError] = useState<string | null>(null)

  function askToDelete(category: Category) {
    setDeleteError(null)
    setDeleting(category)
  }

  // Called by the form after the API saved the category
  function onSaved(saved: Category, wasNew: boolean) {
    toast.add({
      title: wasNew ? "Category added" : "Category updated",
      description: wasNew
        ? `"${saved.name}" was added to your categories.`
        : `Your changes to "${saved.name}" were saved.`,
    })
    reload()
  }

  async function confirmDelete() {
    if (!deleting) return
    setIsDeleting(true)
    setDeleteError(null)
    try {
      await deleteCategory(deleting.id)
      toast.add({
        title: "Category deleted",
        description: `"${deleting.name}" was removed from your categories.`,
      })
      setDeleting(null)
      reload()
    } catch (e) {
      setDeleteError(e instanceof Error ? e.message : "Couldn't delete the category.")
    } finally {
      setIsDeleting(false)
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
                              onClick={() => askToDelete(category)}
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

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete this category?"
        description="This can't be undone. Categories used by transactions can't be deleted."
        confirmLabel="Delete category"
        onConfirm={confirmDelete}
        isPending={isDeleting}
        error={deleteError}
      >
        {deleting && <DeletingCategory category={deleting} />}
      </ConfirmDialog>
      {editing && (
        <CategoryForm
          // A new key per category, so the fields start from its values
          key={editing.category?.id ?? "new"}
          open
          onOpenChange={(open) => !open && setEditing(null)}
          category={editing.category}
          onSaved={(saved) => onSaved(saved, editing.category === null)}
        />
      )}
    </>
  )
}
