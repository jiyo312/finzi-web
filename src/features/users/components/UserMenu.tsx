import { Popover } from "@base-ui/react/popover"
import { ChevronDown, LogOut } from "lucide-react"
import { useState } from "react"
import { useNavigate } from "react-router"

import { Skeleton } from "@/components/ui/skeleton"
import { logout } from "@/features/authentication/service/api"
import { CurrencySelect } from "@/features/currencies/components/CurrencySelect"
import { listCurrencies } from "@/features/currencies/service/api"
import {
  getDefaultCurrencyCode,
  setDefaultCurrencyCode,
} from "@/features/settings/service/preferences"
import { getCurrentUser } from "@/features/users/service/api"
import { useAsyncList } from "@/lib/useAsyncList"

// Defined outside the component so the hooks don't reload on every render. The user is
// wrapped in a list because useAsyncList loads lists.
const loadUser = () => getCurrentUser().then((user) => [user])
const loadCurrencies = () => listCurrencies()

// Up to two initials from the name, or the first letter of the email
function initialsOf(name: string | null, email: string | null): string {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean)
  if (words.length > 0) {
    return words
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase()
  }
  return (email?.[0] ?? "?").toUpperCase()
}

// The profile in the top right corner. It opens a dropdown with the signed-in user's name
// and email, and the default currency.
export function UserMenu() {
  const { items: users, isLoading: userLoading } = useAsyncList(loadUser)
  const { items: currencies, isLoading: currenciesLoading, error: currenciesError } =
    useAsyncList(loadCurrencies)
  const [saved, setSaved] = useState(getDefaultCurrencyCode)

  const navigate = useNavigate()
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState<string | null>(null)

  const user = users[0]
  const name = user?.name ?? user?.email ?? "Account"
  // Show the saved default only if it is still in the currencies table
  const selected = currencies.some((c) => c.currency_code === saved) ? saved : null

  function choose(code: string) {
    setDefaultCurrencyCode(code)
    setSaved(code)
  }

  async function signOut() {
    setIsSigningOut(true)
    setSignOutError(null)
    try {
      await logout()
      navigate("/login", { replace: true })
    } catch (e) {
      setSignOutError(e instanceof Error ? e.message : "Couldn't sign out.")
      setIsSigningOut(false)
    }
  }

  return (
    <Popover.Root>
      <Popover.Trigger
        className="flex items-center gap-2.5 rounded-lg font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        aria-label="Account menu"
      >
        <span
          aria-hidden
          className="flex size-9 items-center justify-center rounded-full bg-[#e9edf6] text-sm"
        >
          {user ? initialsOf(user.name, user.email) : ""}
        </span>
        {userLoading ? (
          <Skeleton className="h-4 w-16" aria-label="Loading account" />
        ) : (
          <span className="max-w-32 truncate">{name}</span>
        )}
        <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner align="end" sideOffset={8} className="z-50">
          <Popover.Popup className="w-72 rounded-xl border bg-white p-4 shadow-lg outline-none">
            <div className="min-w-0">
              <p className="truncate font-semibold">{user?.name ?? "Signed in"}</p>
              {user?.email && (
                <p className="truncate text-sm text-muted-foreground">{user.email}</p>
              )}
            </div>
            <div className="mt-4 border-t pt-4">
              <p className="text-sm font-semibold">Default currency</p>
              <p className="mt-1 mb-2 text-xs text-muted-foreground">
                Used for a receipt that shows no currency symbol and nothing about where the
                merchant is.
              </p>
              {currenciesLoading && (
                <Skeleton className="h-9 w-full" aria-label="Loading currencies" />
              )}
              {currenciesError && (
                <p role="alert" className="text-sm text-destructive">
                  {currenciesError}
                </p>
              )}
              {!currenciesLoading && !currenciesError && (
                <CurrencySelect
                  aria-label="Default currency"
                  className="h-9 w-full"
                  currencies={currencies}
                  value={selected ?? ""}
                  onChange={choose}
                />
              )}
            </div>
            <div className="mt-4 border-t pt-2">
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
