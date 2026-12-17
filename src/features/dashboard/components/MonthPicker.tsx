import { CalendarDays } from "lucide-react"
import { useState } from "react"

import { Button } from "@/shared/components/button"
import { Calendar } from "@/shared/components/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/popover"

export type YearMonth = { year: number; month: number }

type MonthPickerProps = {
  value: YearMonth
  onChange: (value: YearMonth) => void
  // The first and last year the user can pick; the API accepts 2000 to 2100
  minYear: number
  maxYear: number
}

// A button showing the chosen month that opens a calendar. The month and year dropdowns in
// the calendar's header jump to any month of any year in one step, and the arrows move one
// month. The dashboard follows each change; clicking a day closes the calendar.
export function MonthPicker({ value, onChange, minYear, maxYear }: MonthPickerProps) {
  const [open, setOpen] = useState(false)

  const label = new Date(value.year, value.month - 1, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  })

  function goToThisMonth() {
    const today = new Date()
    onChange({ year: today.getFullYear(), month: today.getMonth() + 1 })
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label={`Choose month, now ${label}`}
        className="flex min-w-44 items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-[15px] font-semibold outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 aria-expanded:bg-muted"
      >
        <CalendarDays className="size-4 text-muted-foreground" aria-hidden />
        <span aria-live="polite">{label}</span>
      </PopoverTrigger>
      <PopoverContent align="start" sideOffset={8} className="w-auto p-0">
        <Calendar
          mode="single"
          captionLayout="dropdown"
          // The calendar shows the dashboard's month; a month change from the dropdowns or
          // the arrows is applied straight away
          month={new Date(value.year, value.month - 1, 1)}
          onMonthChange={(date) =>
            onChange({ year: date.getFullYear(), month: date.getMonth() + 1 })
          }
          startMonth={new Date(minYear, 0, 1)}
          endMonth={new Date(maxYear, 11, 1)}
          // Choosing a day only matters for its month, so it applies that month and closes
          onSelect={(date) => {
            if (!date) return
            onChange({ year: date.getFullYear(), month: date.getMonth() + 1 })
            setOpen(false)
          }}
        />
        <div className="border-t p-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="w-full font-semibold text-blue-600"
            onClick={goToThisMonth}
          >
            Go to this month
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
