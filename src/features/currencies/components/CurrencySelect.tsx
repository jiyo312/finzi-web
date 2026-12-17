import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/select"
import type { Currency } from "@/features/currencies/service/api"

type CurrencySelectProps = {
  // The currencies to choose from, loaded from the API
  currencies: Currency[]
  // The code of the chosen currency, such as "PHP"
  value: string
  onChange: (code: string) => void
  // Label for screen readers, since the dropdown has no visible one
  "aria-label": string
  id?: string
  disabled?: boolean
  className?: string
}

// A dropdown of the currencies in the database. Each option shows the symbol, the code and
// the name: "₱ PHP Philippine Peso"
export function CurrencySelect({
  currencies,
  value,
  onChange,
  id,
  disabled,
  className,
  "aria-label": ariaLabel,
}: CurrencySelectProps) {
  return (
    <Select
      value={value}
      onValueChange={(code) => {
        if (code) onChange(code)
      }}
      disabled={disabled}
    >
      <SelectTrigger id={id} aria-label={ariaLabel} className={className}>
        <SelectValue />
      </SelectTrigger>
      {/* alignItemWithTrigger is off so the list opens below the field, not over it */}
      <SelectContent alignItemWithTrigger={false} className="min-w-72">
        {currencies.map((currency) => (
          <SelectItem key={currency.id} value={currency.currency_code}>
            <span className="w-8 text-center">{currency.currency_symbol}</span>
            {currency.currency_code}
            <span className="text-muted-foreground">{currency.currency_name}</span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
