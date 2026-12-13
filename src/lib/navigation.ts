import { useEffect, useState } from "react"

// A small History API router, enough for a handful of top-level pages.
// Paths are plain strings such as "/transactions". The Link component is in router.tsx.

const NAVIGATE_EVENT = "app:navigate"

export function navigate(path: string) {
  if (path === window.location.pathname) return
  window.history.pushState({}, "", path)
  window.dispatchEvent(new Event(NAVIGATE_EVENT))
}

// The current path, kept up to date on link clicks and the browser's back and forward buttons
export function usePath() {
  const [path, setPath] = useState(() => window.location.pathname)

  useEffect(() => {
    const update = () => setPath(window.location.pathname)
    window.addEventListener(NAVIGATE_EVENT, update)
    window.addEventListener("popstate", update)
    return () => {
      window.removeEventListener(NAVIGATE_EVENT, update)
      window.removeEventListener("popstate", update)
    }
  }, [])

  return path
}
