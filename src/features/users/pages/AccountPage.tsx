import { Trash2, TriangleAlert } from "lucide-react"
import { useState } from "react"
import { useNavigate } from "react-router"
import { PageHeader } from "@/app/layout/PageHeader"
import { Button } from "@/shared/components/button"
import { Card, CardContent } from "@/shared/components/card"
import { Skeleton } from "@/shared/components/skeleton"
import { ConfirmDialog } from "@/shared/components/confirm-dialog"
import { useToast } from "@/shared/components/use-toast"
import { CurrencySelect } from "@/features/currencies/components/CurrencySelect"
import { listCurrencies } from "@/features/currencies/service/api"
import { deleteAccount, updateDefaultCurrency } from "@/features/users/service/api"
import { initialsOf } from "@/features/users/initials"
import { useCurrentUser } from "@/features/users/useCurrentUser"
import { useAsyncList } from "@/shared/lib/useAsyncList"

// Defined outside the component so the hook doesn't reload on every render
const loadCurrencies = () => listCurrencies()

export function AccountPage() {
  // Loaded by RequireAuth before any page is shown
  const { user, setUser } = useCurrentUser()
  const navigate = useNavigate()
  const toast = useToast()
  const {
    items: currencies,
    isLoading: currenciesLoading,
    error: currenciesError,
    reload: reloadCurrencies,
  } = useAsyncList(loadCurrencies)
  const [currencyError, setCurrencyError] = useState<string | null>(null)
  const [isConfirming, setIsConfirming] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  async function chooseCurrency(code: string) {
    setCurrencyError(null)
    try {
      setUser(await updateDefaultCurrency(code))
      toast.add({
        title: "Default currency updated",
        description: `New receipts without a currency clue will use ${code}.`,
      })
    } catch (e) {
      setCurrencyError(e instanceof Error ? e.message : "Couldn't save the default currency.")
    }
  }

  function askToDelete() {
    setDeleteError(null)
    setIsConfirming(true)
  }

  async function confirmDelete() {
    setIsDeleting(true)
    setDeleteError(null)
    try {
      await deleteAccount()
      // The toast lives above the routes, so it is still shown on the login page
      toast.add({
        title: "Account deleted",
        description: "Your account and all your data were permanently deleted.",
        timeout: 8000,
      })
      navigate("/", { replace: true })
    } catch (e) {
      setDeleteError(e instanceof Error ? e.message : "Couldn't delete your account.")
      setIsDeleting(false)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Your profile"
        title="Account"
        description="Your sign-in details and account settings."
      />
      <div className="grid max-w-2xl gap-6">
        <Card>
          <CardContent className="flex items-center gap-4">
            <span
              aria-hidden
              className="flex size-14 flex-none items-center justify-center rounded-full bg-[#e9edf6] text-lg font-bold"
            >
              {initialsOf(user.name, user.email)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold">{user.name ?? "Signed in"}</p>
              {user.email && (
                <p className="truncate text-sm text-muted-foreground">{user.email}</p>
              )}
              <p className="mt-0.5 text-xs text-muted-foreground">Signed in with Google</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3">
            <div>
              <h2 className="text-base font-semibold">Default currency</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Used for a receipt that shows no currency symbol and nothing about where the
                merchant is. You can still change the currency of each receipt before saving it.
              </p>
            </div>
            {currenciesLoading && (
              <Skeleton className="h-9 w-full max-w-xs" aria-label="Loading currencies" />
            )}
            {currenciesError && (
              <div className="flex items-center gap-3">
                <p role="alert" className="text-sm text-destructive">
                  {currenciesError}
                </p>
                <Button type="button" variant="outline" onClick={reloadCurrencies}>
                  Try again
                </Button>
              </div>
            )}
            {currencyError && (
              <p role="alert" className="text-sm text-destructive">
                {currencyError}
              </p>
            )}
            {!currenciesLoading && !currenciesError && (
              <CurrencySelect
                aria-label="Default currency"
                className="h-9 w-full max-w-xs"
                currencies={currencies}
                value={user.default_currency}
                onChange={chooseCurrency}
              />
            )}
          </CardContent>
        </Card>

        <section aria-labelledby="danger-zone-title">
          <h2 id="danger-zone-title" className="mb-3 text-[15px] font-semibold text-red-600">
            Danger zone
          </h2>
          <Card className="border-red-200">
            <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold">Delete account</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Permanently delete your account, receipts, transactions and categories. This
                  can't be undone.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={askToDelete}
                className="h-10 flex-none border-red-300 px-4 font-semibold text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 aria-hidden />
                Delete account
              </Button>
            </CardContent>
          </Card>
        </section>
      </div>
      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title="Delete your account?"
        description="This permanently deletes your account and everything in it. It can't be undone."
        confirmLabel="Delete my account"
        requiredText="DELETE"
        onConfirm={confirmDelete}
        isPending={isDeleting}
        error={deleteError}
      >
        <div className="flex items-start gap-3 text-left">
          <TriangleAlert className="mt-0.5 size-4 flex-none text-red-600" aria-hidden />
          <div className="text-sm">
            <p className="font-semibold">This will delete:</p>
            <ul className="mt-1 list-disc pl-4 text-muted-foreground">
              <li>All your receipts and their files</li>
              <li>All your transactions</li>
              <li>All your categories</li>
              <li>Your profile and sign-in</li>
            </ul>
          </div>
        </div>
      </ConfirmDialog>
    </>
  )
}
