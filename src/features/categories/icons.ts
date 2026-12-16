import {
  Banknote,
  Bus,
  CreditCard,
  Gamepad2,
  HeartPulse,
  Home,
  PiggyBank,
  Plug,
  ShoppingBasket,
  Sofa,
  Tag,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react"

// Icons for the default categories, by lowercase name
const ICONS: Record<string, LucideIcon> = {
  groceries: ShoppingBasket,
  utilities: Plug,
  food: UtensilsCrossed,
  housing: Home,
  transportation: Bus,
  health: HeartPulse,
  household: Sofa,
  entertainment: Gamepad2,
  debts: CreditCard,
  salary: Banknote,
  "emergency fund": PiggyBank,
}

// The icon shown for a category in lists. A category the user added or renamed gets a
// generic tag.
export function categoryIcon(name: string): LucideIcon {
  return ICONS[name.toLowerCase()] ?? Tag
}
