import { Popover } from "@base-ui/react/popover"
import { ChevronDown, LogOut } from "lucide-react"
import { useState } from "react"
import { useNavigate } from "react-router"

import { Skeleton } from "@/shared/components/skeleton"
import { logout } from "@/core/authentication/service/api"
import { CurrencySelect } from "@/features/currencies/components/CurrencySelect"
import { listCurrencies } from "@/features/currencies/service/api"
import { updateDefaultCurrency } from "@/features/users/service/api"
import { useCurrentUser } from "@/features/users/useCurrentUser"
import { useAsyncList } from "@/shared/lib/useAsyncList"

// Defined outside the component so the hook doesn't reload on every render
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
  // Loaded by RequireAuth before any page is shown
  const { user, setUser } = useCurrentUser()
  const { items: currencies, isLoading: currenciesLoading, error: currenciesError } =
    useAsyncList(loadCurrencies)
  const [currencyError, setCurrencyError] = useState<string | null>(null)

  const navigate = useNavigate()
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState<string | null>(null)

  const name = user.name ?? user.email ?? "Account"

  async function choose(code: string) {
    setCurrencyError(null)
    try {
      setUser(await updateDefaultCurrency(code))
    } catch (e) {
      setCurrencyError(e instanceof Error ? e.message : "Couldn't save the default currency.")
    }
  }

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
    <Popover.Root>
      <Popover.Trigger
        className="flex items-center gap-2.5 rounded-lg font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        aria-label="Account menu"
      >
        <span
          aria-hidden
          className="flex size-9 items-center justify-center rounded-full bg-[#e9edf6] text-sm"
        >
          {initialsOf(user.name, user.email)}
        </span>
        <span className="max-w-32 truncate">{name}</span>
        <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner align="end" sideOffset={8} className="z-50">
          <Popover.Popup className="w-72 rounded-xl border bg-white p-4 shadow-lg outline-none">
            <div className="min-w-0">
              <p className="truncate font-semibold">{user.name ?? "Signed in"}</p>
              {user.email && (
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
              {currencyError && (
                <p role="alert" className="mb-2 text-sm text-destructive">
                  {currencyError}
                </p>
              )}
              {!currenciesLoading && !currenciesError && (
                <CurrencySelect
                  aria-label="Default currency"
                  className="h-9 w-full"
                  currencies={currencies}
                  value={user.default_currency}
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
