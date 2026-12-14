import { ShoppingBasket, Tag, type LucideIcon } from "lucide-react"

// The icon shown for a category in lists. Only Groceries exists for now; any other
// category gets a generic tag until it is given its own icon here.
export function categoryIcon(name: string): LucideIcon {
  switch (name.toLowerCase()) {
    case "groceries":
      return ShoppingBasket
    default:
      return Tag
  }
}
