import { useState } from "react"

import { PageHeader } from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { CurrencySelect } from "@/features/currencies/components/CurrencySelect"
import { listCurrencies } from "@/features/currencies/service/api"
import {
  getDefaultCurrencyCode,
  setDefaultCurrencyCode,
} from "@/features/settings/service/preferences"
import { useAsyncList } from "@/lib/useAsyncList"

// Defined outside the component so the hook doesn't reload on every render
const loadCurrencies = () => listCurrencies()

export function SettingsPage() {
  const { items: currencies, isLoading, error, reload } = useAsyncList(loadCurrencies)
  const [saved, setSaved] = useState(getDefaultCurrencyCode)
  // The choice in the dropdown, kept apart from the saved one until Save is pressed
  const [choice, setChoice] = useState<string | null>(null)

  // Until the user picks, the dropdown shows the saved default, if it still exists
  const savedStillExists = currencies.some((c) => c.currency_code === saved)
  const selected = choice ?? (savedStillExists ? saved : null)
  const isDirty = selected !== null && selected !== saved

  function save() {
    if (!selected) return
    setDefaultCurrencyCode(selected)
    setSaved(selected)
    setChoice(null)
  }

  return (
    <>
      <PageHeader
        eyebrow="Preferences"
        title="Settings"
        description="Choose how Finzi works for you."
      />

      <Card className="max-w-xl">
        <CardContent className="space-y-4">
          <div>
            <h2 className="text-base font-semibold">Default currency</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Used for a receipt that shows no currency symbol and nothing about where the
              merchant is. You can still change the currency of each receipt before saving it.
            </p>
          </div>

          {isLoading && <Skeleton className="h-9 w-48" aria-label="Loading currencies" />}

          {error && (
            <div className="flex items-center gap-3">
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
              <Button type="button" variant="outline" onClick={reload}>
                Try again
              </Button>
            </div>
          )}

          {!isLoading && !error && (
            <div className="flex items-center gap-3">
              <CurrencySelect
                aria-label="Default currency"
                className="h-9 w-48"
                currencies={currencies}
                value={selected ?? ""}
                onChange={setChoice}
              />
              <Button
                type="button"
                size="lg"
                disabled={!isDirty}
                onClick={save}
                className="bg-blue-600 font-semibold text-white hover:bg-blue-700"
              >
                Save
              </Button>
              {!isDirty && selected !== null && selected === saved && (
                <span role="status" className="text-sm text-muted-foreground">
                  Saved
                </span>
              )}
            </div>
          )}

          {!isLoading && !error && saved === null && (
            <p className="text-sm text-muted-foreground">
              No default chosen yet. The server's default is used.
            </p>
          )}
        </CardContent>
      </Card>
    </>
  )
}
