import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

type DataStateProps = {
  isLoading: boolean
  error: string | null
  isEmpty: boolean
  // Shown when the list loaded but has no rows
  emptyMessage: string
  onRetry: () => void
  // The table, rendered only when there is data to show
  children: React.ReactNode
}

// Shows a loading placeholder, an error with a retry button, an empty message, or the
// table, so each list page doesn't repeat this logic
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
      <div className="space-y-3 p-4" aria-busy="true" aria-label="Loading">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
        <Button type="button" variant="outline" onClick={onRetry}>
          Try again
        </Button>
      </div>
    )
  }

  if (isEmpty) {
    return <p className="px-6 py-12 text-center text-sm text-muted-foreground">{emptyMessage}</p>
  }

  return <>{children}</>
}
