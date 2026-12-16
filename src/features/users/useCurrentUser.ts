import { createContext, useContext } from "react"

import type { CurrentUser } from "@/features/users/service/api"

export const CurrentUserContext = createContext<CurrentUser | null>(null)

// The signed-in user. Only works inside RequireAuth, which loads it before showing the page.
export function useCurrentUser(): CurrentUser {
  const user = useContext(CurrentUserContext)
  if (!user) throw new Error("useCurrentUser must be used inside RequireAuth")
  return user
}
