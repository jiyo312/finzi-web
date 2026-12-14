import { isActive, NAV_ITEMS } from "@/components/layout/nav"
import { Link } from "@/lib/router"
import { cn } from "@/lib/utils"

type BottomNavProps = {
  // The current path, used to mark the active item
  path: string
}

// The menu for tablets and phones, fixed to the bottom of the screen
export function BottomNav({ path }: BottomNavProps) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 border-t bg-white pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto grid max-w-2xl grid-cols-2">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const active = isActive(path, to)
          return (
            <li key={to}>
              <Link
                to={to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-muted-foreground transition-colors",
                  active && "text-[#1765df]"
                )}
              >
                <Icon className="size-5" aria-hidden />
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
