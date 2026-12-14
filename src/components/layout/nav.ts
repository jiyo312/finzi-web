import { ArrowLeftRight, ReceiptText, type LucideIcon } from "lucide-react"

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
]

export function isActive(path: string, to: string) {
  return path === to || path.startsWith(`${to}/`)
}
