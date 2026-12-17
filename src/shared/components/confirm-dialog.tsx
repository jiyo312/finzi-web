import { AlertDialog } from "@base-ui/react/alert-dialog"
import { Loader2, TriangleAlert } from "lucide-react"
import type { ReactNode } from "react"

import { Button } from "@/shared/components/button"

type ConfirmDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: ReactNode
  // What is being deleted, shown in a card between the text and the buttons
  children?: ReactNode
  confirmLabel: string
  onConfirm: () => void
  // True while the request runs: the buttons are disabled and the confirm button spins
  isPending?: boolean
  // A failed request, shown inside the dialog so the user can retry or cancel
  error?: string | null
}

// A centered confirmation for a destructive action, with a red warning icon. It stays open
// while the request runs and when it fails, so the error is read where the click happened.
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  confirmLabel,
  onConfirm,
  isPending = false,
  error = null,
}: ConfirmDialogProps) {
  return (
    <AlertDialog.Root open={open} onOpenChange={(next) => !isPending && onOpenChange(next)}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-[2px] transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <AlertDialog.Popup className="fixed top-1/2 left-1/2 z-50 w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-6 shadow-2xl outline-none transition duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
          <div className="flex flex-col items-center text-center">
            <span
              aria-hidden
              className="flex size-14 items-center justify-center rounded-full bg-red-50 ring-8 ring-red-50/60"
            >
              <TriangleAlert className="size-7 text-red-600" />
            </span>
            <AlertDialog.Title className="mt-5 text-lg font-bold">{title}</AlertDialog.Title>
            <AlertDialog.Description className="mt-1.5 text-sm text-muted-foreground">
              {description}
            </AlertDialog.Description>
          </div>
          {children && <div className="mt-5 rounded-xl border bg-[#f7f9fd] p-3.5">{children}</div>}
          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {error}
            </p>
          )}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <AlertDialog.Close
              disabled={isPending}
              render={<Button type="button" variant="outline" size="lg" className="h-10" />}
            >
              Cancel
            </AlertDialog.Close>
            <Button
              type="button"
              size="lg"
              disabled={isPending}
              onClick={onConfirm}
              className="h-10 bg-red-600 font-semibold text-white hover:bg-red-700 focus-visible:ring-red-600/30"
            >
              {isPending && <Loader2 className="animate-spin" aria-hidden />}
              {isPending ? "Deleting…" : confirmLabel}
            </Button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
