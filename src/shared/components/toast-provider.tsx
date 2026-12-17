import { Toast } from "@base-ui/react/toast"
import { CircleCheck, X } from "lucide-react"
import type { ReactNode } from "react"

// Draws the toasts that useToast().add() creates. Toasts stack in the top right corner and
// close after a few seconds, or when the user presses the X.
function ToastList() {
  const { toasts } = Toast.useToastManager()
  return (
    <Toast.Portal>
      <Toast.Viewport className="fixed top-4 right-4 z-[60] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2 outline-none">
        {toasts.map((toast) => (
          <Toast.Root
            key={toast.id}
            toast={toast}
            className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-white p-3.5 shadow-lg transition duration-200 data-ending-style:translate-x-4 data-ending-style:opacity-0 data-starting-style:translate-x-4 data-starting-style:opacity-0"
          >
            <span
              aria-hidden
              className="flex size-8 flex-none items-center justify-center rounded-full bg-emerald-50"
            >
              <CircleCheck className="size-5 text-emerald-600" />
            </span>
            <div className="min-w-0 flex-1">
              <Toast.Title className="text-sm font-semibold" />
              <Toast.Description className="mt-0.5 text-sm text-muted-foreground" />
            </div>
            <Toast.Close
              aria-label="Dismiss"
              className="flex size-6 flex-none items-center justify-center rounded-md text-muted-foreground hover:bg-muted"
            >
              <X className="size-4" aria-hidden />
            </Toast.Close>
          </Toast.Root>
        ))}
      </Toast.Viewport>
    </Toast.Portal>
  )
}

// Put once around the app, so any page can show a toast
export function ToastProvider({ children }: { children: ReactNode }) {
  return (
    <Toast.Provider timeout={4000} limit={3}>
      {children}
      <ToastList />
    </Toast.Provider>
  )
}
