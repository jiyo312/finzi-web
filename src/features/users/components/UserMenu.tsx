import { Popover } from "@base-ui/react/popover"
import { ChevronDown, LogOut, UserRound } from "lucide-react"
import { useState } from "react"
import { Link, useNavigate } from "react-router"

import { logout } from "@/core/authentication/service/api"
import { initialsOf } from "@/features/users/initials"
import { useCurrentUser } from "@/features/users/useCurrentUser"
import { cn } from "@/shared/lib/utils"

// The profile: in the top right corner on tablets and phones, and at the bottom of the
// sidebar on desktop. It opens a dropdown with the signed-in user's name and email, a link
// to the account page, and sign out.
export function UserMenu({ variant = "topbar" }: { variant?: "topbar" | "sidebar" }) {
  const inSidebar = variant === "sidebar"
  // Loaded by RequireAuth before any page is shown
  const { user } = useCurrentUser()

  const navigate = useNavigate()
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState<string | null>(null)

  const [menuOpen, setMenuOpen] = useState(false)

  const name = user.name ?? user.email ?? "Account"

  async function signOut() {
    setIsSigningOut(true)
    setSignOutError(null)
    try {
      await logout()
      navigate("/", { replace: true })
    } catch (e) {
      setSignOutError(e instanceof Error ? e.message : "Couldn't sign out.")
      setIsSigningOut(false)
    }
  }

  return (
    <Popover.Root open={menuOpen} onOpenChange={setMenuOpen}>
      <Popover.Trigger
        className={cn(
          "flex items-center gap-2.5 rounded-lg font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
          inSidebar && "w-full p-1 text-left hover:bg-[#eaf2ff]"
        )}
        aria-label="Account menu"
      >
        <span
          aria-hidden
          className="flex size-9 items-center justify-center rounded-full bg-[#e9edf6] text-sm"
        >
          {initialsOf(user.name, user.email)}
        </span>
        <span className={cn("truncate", inSidebar ? "min-w-0 flex-1" : "max-w-32")}>{name}</span>
        <ChevronDown
          className={cn("size-4 flex-none text-muted-foreground", inSidebar && "rotate-180")}
          aria-hidden
        />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          side={inSidebar ? "top" : "bottom"}
          align={inSidebar ? "start" : "end"}
          sideOffset={8}
          className="z-50"
        >
          <Popover.Popup className="w-72 rounded-xl border bg-white p-4 shadow-lg outline-none">
            <div className="min-w-0">
              <p className="truncate font-semibold">{user.name ?? "Signed in"}</p>
              {user.email && (
                <p className="truncate text-sm text-muted-foreground">{user.email}</p>
              )}
            </div>
            <div className="mt-4 border-t pt-2">
              <Link
                to="/account"
                onClick={() => setMenuOpen(false)}
                className="flex h-9 w-full items-center gap-2 rounded-lg px-2 text-sm font-semibold text-[#46536d] hover:bg-[#eaf2ff] hover:text-[#1765df]"
              >
                <UserRound className="size-4" aria-hidden />
                Account settings
              </Link>
              <button
                type="button"
                onClick={signOut}
                disabled={isSigningOut}
                className="flex h-9 w-full items-center gap-2 rounded-lg px-2 text-sm font-semibold text-[#46536d] hover:bg-[#eaf2ff] hover:text-[#1765df] disabled:opacity-50"
              >
                <LogOut className="size-4" aria-hidden />
                Sign out
              </button>
              {signOutError && (
                <p role="alert" className="mt-1 px-2 text-sm text-destructive">
                  {signOutError}
                </p>
              )}
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
