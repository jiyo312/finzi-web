import { useCallback, useSyncExternalStore } from "react"

// Desktop starts at Tailwind's lg breakpoint. Below it (tablets and phones) the app
// uses the bottom menu and the list views instead of the sidebar and tables.
export const DESKTOP_QUERY = "(min-width: 1024px)"

// Whether the media query matches, kept up to date when the window is resized
export function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (notify: () => void) => {
      const media = window.matchMedia(query)
      media.addEventListener("change", notify)
      return () => media.removeEventListener("change", notify)
    },
    [query]
  )

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  )
}

export function useIsDesktop() {
  return useMediaQuery(DESKTOP_QUERY)
}
