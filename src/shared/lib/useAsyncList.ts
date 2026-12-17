import { useCallback, useEffect, useState } from "react"

type AsyncList<T> = {
  items: T[]
  isLoading: boolean
  error: string | null
  // Load the list again, for the retry button
  reload: () => void
}

// The state of one load. `attempt` says which load it belongs to, so a new load
// can tell its own result from a stale one.
type Result<T> = { attempt: number; items: T[]; error: string | null }

// Loads a list when the component mounts. `load` must not change between renders,
// so define it outside the component or wrap it in useCallback.
export function useAsyncList<T>(load: () => Promise<T[]>): AsyncList<T> {
  // Bumped by reload() to run the effect again
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<Result<T> | null>(null)

  useEffect(() => {
    // Ignore the result if the page was left or a newer load started
    let cancelled = false
    load()
      .then((items) => {
        if (!cancelled) setResult({ attempt, items, error: null })
      })
      .catch((e) => {
        if (!cancelled) {
          setResult({
            attempt,
            items: [],
            error: e instanceof Error ? e.message : "Something went wrong.",
          })
        }
      })
    return () => {
      cancelled = true
    }
  }, [load, attempt])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])

  // Loading until a result arrives for the current attempt, so no state is set
  // synchronously in the effect
  const current = result?.attempt === attempt ? result : null
  return {
    items: current?.items ?? [],
    isLoading: current === null,
    error: current?.error ?? null,
    reload,
  }
}
