import { ArrowLeftRight, ReceiptText, Settings, type LucideIcon } from "lucide-react"

export type NavItem = {
  to: string
  label: string
  icon: LucideIcon
}

// The menu, shared by the sidebar (desktop) and the bottom menu (tablet and phone).
// Adding a receipt is the "Add receipt" button on each page.
export const NAV_ITEMS: NavItem[] = [
  { to: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { to: "/receipts", label: "Receipts", icon: ReceiptText },
  { to: "/settings", label: "Settings", icon: Settings },
]
