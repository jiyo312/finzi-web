import { Button } from "@/shared/components/button"
import { Card } from "@/shared/components/card"
import { Skeleton } from "@/shared/components/skeleton"

type DataStateProps = {
  isLoading: boolean
  error: string | null
  isEmpty: boolean
  // Shown when the list loaded but has no rows
  emptyMessage: string
  onRetry: () => void
  // The list, rendered only when there is data to show. It brings its own card or cards.
  children: React.ReactNode
}

// Shows a loading placeholder, an error with a retry button, an empty message, or the
// list, so each list page doesn't repeat this logic. The first three are drawn inside
// a card; the list is not, so a page can render cards of its own.
export function DataState({
  isLoading,
  error,
  isEmpty,
  emptyMessage,
  onRetry,
  children,
}: DataStateProps) {
  if (isLoading) {
    return (
      <Card className="p-0">
        <div className="space-y-3 p-4" aria-busy="true" aria-label="Loading">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="p-0">
        <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
          <Button type="button" variant="outline" onClick={onRetry}>
            Try again
          </Button>
        </div>
      </Card>
    )
  }

  if (isEmpty) {
    return (
      <Card className="p-0">
        <p className="px-6 py-12 text-center text-sm text-muted-foreground">{emptyMessage}</p>
      </Card>
    )
  }

  return <>{children}</>
}
