import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/select"
import type { Category } from "@/features/categories/service/api"

type CategorySelectProps = {
  // The categories to choose from, loaded from the API
  categories: Category[]
  // The id of the chosen category, or "" when none is chosen yet
  value: string
  onChange: (id: string) => void
  // Label for screen readers, since the dropdown has no visible one
  "aria-label": string
  id?: string
  disabled?: boolean
  className?: string
}

// A dropdown of categories. Each option shows the name; the trigger shows a prompt until
// one is chosen.
export function CategorySelect({
  categories,
  value,
  onChange,
  id,
  disabled,
  className,
  "aria-label": ariaLabel,
}: CategorySelectProps) {
  const selected = categories.find((c) => c.id === value)
  return (
    <Select
      value={value}
      onValueChange={(next) => {
        if (next) onChange(next)
      }}
      disabled={disabled}
    >
      <SelectTrigger id={id} aria-label={ariaLabel} className={className}>
        <SelectValue>
          {selected ? selected.name : <span className="text-muted-foreground">Choose a category</span>}
        </SelectValue>
      </SelectTrigger>
      {/* alignItemWithTrigger is off so the list opens below the field, not over it */}
      <SelectContent alignItemWithTrigger={false} className="min-w-56">
        {categories.map((category) => (
          <SelectItem key={category.id} value={category.id}>
            {category.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
