import type { LucideIcon } from "lucide-react"

import { cn } from "@/shared/lib/utils"

type MonthSectionProps = {
  // For example "June 2025"
  label: string
  // The ListRow items of that month
  children: React.ReactNode
}

// A month heading followed by its rows
export function MonthSection({ label, children }: MonthSectionProps) {
  return (
    <section className="mt-6 first:mt-0">
      <h2 className="mb-3 text-[15px] font-semibold">{label}</h2>
      <ul className="grid gap-3">{children}</ul>
    </section>
  )
}

type ListRowProps = {
  icon: LucideIcon
  // Extra classes for the icon circle, to change its color
  iconClassName?: string
  title: string
  // The line under the title, such as the date and category
  subtitle: string
  // The value on the right, such as the amount
  trailing: string
  // Extra classes for the value, to change its color
  trailingClassName?: string
}

// One row of a list on tablets and phones: an icon circle, a title with a subtitle
// under it, and a value on the right. The title wraps, never truncates, so the
// subtitle and value stay where they are in every row.
export function ListRow({
  icon: Icon,
  iconClassName,
  title,
  subtitle,
  trailing,
  trailingClassName,
}: ListRowProps) {
  return (
    <li className="flex items-center gap-3.5 rounded-2xl border bg-white p-3.5 shadow-[0_4px_18px_#23395b06]">
      <span
        aria-hidden
        className={cn(
          "flex size-11 flex-none items-center justify-center rounded-full bg-[#dbe9ff] text-[#1765df]",
          iconClassName
        )}
      >
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold [overflow-wrap:anywhere]">{title}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
      </div>
      <p className={cn("flex-none text-sm font-semibold tabular-nums", trailingClassName)}>
        {trailing}
      </p>
    </li>
  )
}
