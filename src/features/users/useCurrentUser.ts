import { createContext, useContext } from "react"

import type { CurrentUser } from "@/features/users/service/api"

type CurrentUserValue = {
  user: CurrentUser
  // Replaces the user, for example after the default currency was changed
  setUser: (user: CurrentUser) => void
}

export const CurrentUserContext = createContext<CurrentUserValue | null>(null)

// The signed-in user. Only works inside RequireAuth, which loads it before showing the page.
export function useCurrentUser(): CurrentUserValue {
  const value = useContext(CurrentUserContext)
  if (!value) throw new Error("useCurrentUser must be used inside RequireAuth")
  return value
}
