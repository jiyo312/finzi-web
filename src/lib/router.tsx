import { cn } from "@/lib/utils"
import { navigate } from "@/lib/navigation"

// A link that changes the page without reloading. Modified clicks (new tab, etc.)
// are left to the browser. The router state lives in navigation.ts.

type LinkProps = Omit<React.ComponentProps<"a">, "href"> & { to: string }

export function Link({ to, onClick, className, ...props }: LinkProps) {
  return (
    <a
      href={to}
      className={cn(className)}
      onClick={(event) => {
        onClick?.(event)
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return
        }
        event.preventDefault()
        navigate(to)
      }}
      {...props}
    />
  )
}
