import { useCallback, useEffect, useState } from "react"
import { Navigate, Outlet, useNavigate } from "react-router"

import { PageFallback } from "@/app/layout/PageFallback"
import { Button } from "@/shared/components/button"
import { getCurrentUser, UnauthorizedError, type CurrentUser } from "@/features/users/service/api"
import { CurrentUserContext } from "@/features/users/useCurrentUser"
import { onUnauthorized } from "@/shared/lib/unauthorized"

type State =
  | { status: "loading" }
  | { status: "signedOut" }
  | { status: "error"; message: string }
  | { status: "signedIn"; user: CurrentUser }

// Shows the pages inside it only to a signed-in user. It asks the API who the user is
// first, and sends anyone without a valid session to the login page (/). If the session ends later
// (it expires, or the user signs out in another tab), the next API call that gets a 401
// sends the user to the login page too.
export function RequireAuth() {
  const navigate = useNavigate()
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<State>({ status: "loading" })

  useEffect(() => {
    let cancelled = false
    getCurrentUser()
      .then((user) => {
        if (!cancelled) setState({ status: "signedIn", user })
      })
      .catch((e) => {
        if (cancelled) return
        if (e instanceof UnauthorizedError) setState({ status: "signedOut" })
        else
          setState({
            status: "error",
            message: e instanceof Error ? e.message : "Something went wrong.",
          })
      })
    return () => {
      cancelled = true
    }
  }, [attempt])

  // A 401 from any later request means the session is gone
  useEffect(
    () => onUnauthorized(() => navigate("/", { replace: true })),
    [navigate]
  )

  const setUser = useCallback(
    (user: CurrentUser) => setState({ status: "signedIn", user }),
    []
  )

  const retry = useCallback(() => {
    setState({ status: "loading" })
    setAttempt((n) => n + 1)
  }, [])

  if (state.status === "loading") return <PageFallback />
  if (state.status === "signedOut") return <Navigate to="/" replace />
  if (state.status === "error") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3">
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
        <Button type="button" variant="outline" onClick={retry}>
          Try again
        </Button>
      </div>
    )
  }
  return (
    <CurrentUserContext.Provider value={{ user: state.user, setUser }}>
      <Outlet />
    </CurrentUserContext.Provider>
  )
}
