import { cn } from "@/shared/lib/utils"

// The look of the Input component, for the native <select> and <textarea> elements
// the forms use alongside it
export const FIELD_CLASS =
  "w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"

type FormFieldProps = {
  label: string
  htmlFor: string
  // Optional help text under the field
  hint?: string
  className?: string
  children: React.ReactNode
}

// A label above a form control, with optional help text under it
export function FormField({ label, htmlFor, hint, className, children }: FormFieldProps) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}
