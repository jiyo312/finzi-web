import { useEffect, useState } from "react"
import { Check, FileText, Info, Loader2, TriangleAlert } from "lucide-react"

import { Button } from "@/shared/components/button"
import { Card, CardContent } from "@/shared/components/card"
import { cn } from "@/shared/lib/utils"

export type ProcessingStatus = "processing" | "done" | "error"

type ReceiptProcessingProps = {
  file: File
  status: ProcessingStatus
  // True once /extract has read the text, so the first step shows as done
  textExtracted: boolean
  error?: string | null
  onRetry: () => void
  onCancel: () => void
}

export function ReceiptProcessing({
  file,
  status,
  textExtracted,
  error,
  onRetry,
  onCancel,
}: ReceiptProcessingProps) {
  const isImage = file.type.startsWith("image/")
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  useEffect(() => {
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  return (
    <div className="space-y-5">
      <Card className="p-3">
        <CardContent className="px-3 py-6">
          <div className="flex items-center gap-6">
            <StatusRing status={status} />
            <div>
              {status === "processing" && (
                <>
                  <h2 className="text-xl font-bold">Extracting receipt details...</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Our AI is reading your receipt and extracting useful information.
                    This will only take a few seconds.
                  </p>
                </>
              )}
              {status === "done" && (
                <>
                  <h2 className="text-xl font-bold">Receipt details extracted</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    We found the merchant, date, total and line items. Review the
                    results before saving.
                  </p>
                </>
              )}
              {status === "error" && (
                <>
                  <h2 className="text-xl font-bold">We couldn't read this receipt</h2>
                  <p role="alert" className="mt-1 text-sm text-destructive">
                    {error ?? "Something went wrong. Please try again."}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <Button type="button" size="sm" onClick={onRetry}>
                      Try again
                    </Button>
                    <Button type="button" size="sm" variant="outline" onClick={onCancel}>
                      Choose another receipt
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
          {status === "processing" && (
            <div className="mt-5 flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-3 text-xs text-blue-900/80">
              <Info className="size-3.5 flex-none" aria-hidden />
              Keep this page open while we process your receipt.
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-5 md:grid-cols-2">
        <Card className="p-3">
          <CardContent className="px-3 py-3">
            <h2 className="mb-4 text-base font-semibold">Uploaded receipt</h2>
            <div className="relative flex h-80 items-center justify-center overflow-hidden rounded-xl border bg-muted/40">
              {previewUrl && isImage ? (
                <img
                  src={previewUrl}
                  alt={`Preview of ${file.name}`}
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
                  <FileText className="size-8" aria-hidden />
                  {file.name}
                </div>
              )}
              {status === "processing" && <ScanLine />}
            </div>
          </CardContent>
        </Card>

        <Card className="p-3">
          <CardContent className="px-3 py-3">
            <h2 className="mb-4 text-base font-semibold">Processing steps</h2>
            <ul className="space-y-5">
              <Step
                title="Extracting text from receipt"
                detail="Text and numbers on the receipt"
                state={readingState(status, textExtracted)}
              />
              <Step
                title="Organizing text into transaction details"
                detail="Merchant, date, items and amounts"
                state={detailsState(status, textExtracted)}
              />
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

type StepState = "pending" | "current" | "done" | "error"

// Reading the text (/extract) finishes before extracting the details (/structure) starts
function readingState(status: ProcessingStatus, textExtracted: boolean): StepState {
  if (status === "done" || textExtracted) return "done"
  if (status === "error") return "error"
  return "current"
}

function detailsState(status: ProcessingStatus, textExtracted: boolean): StepState {
  if (status === "done") return "done"
  // A failure before the text was read leaves this step untouched
  if (status === "error") return textExtracted ? "error" : "pending"
  return textExtracted ? "current" : "pending"
}

// A glowing line that sweeps down the preview while the receipt is being read.
// Hidden for users who ask the OS to reduce motion.
function ScanLine() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 animate-receipt-scan motion-reduce:hidden"
    >
      {/* Soft blue trail above the line, so it reads as having just scanned that area */}
      <div className="h-16 -translate-y-full bg-gradient-to-b from-transparent to-blue-500/20" />
      <div className="h-0.5 -translate-y-16 bg-blue-500 shadow-[0_0_12px_2px_rgb(59_130_246_/_0.6)]" />
    </div>
  )
}

function StatusRing({ status }: { status: ProcessingStatus }) {
  return (
    <div
      className={cn(
        "flex size-20 flex-none items-center justify-center rounded-full border-[6px]",
        status === "processing" && "border-blue-100 text-blue-600",
        status === "done" && "border-emerald-500 text-blue-600",
        status === "error" && "border-destructive/30 text-destructive"
      )}
    >
      {status === "processing" && <Loader2 className="size-8 animate-spin" aria-hidden />}
      {status === "done" && <Check className="size-8" aria-hidden />}
      {status === "error" && <TriangleAlert className="size-8" aria-hidden />}
    </div>
  )
}

function Step({
  title,
  detail,
  state,
}: {
  title: string
  detail: string
  state: StepState
}) {
  return (
    <li className="flex gap-3">
      <span
        className={cn(
          "flex size-6 flex-none items-center justify-center rounded-full border-2 border-border text-white",
          state === "done" && "border-emerald-500 bg-emerald-500",
          state === "current" && "border-blue-400 text-blue-500",
          state === "error" && "border-destructive/40 text-destructive"
        )}
      >
        {state === "done" && <Check className="size-3.5" aria-hidden />}
        {state === "current" && <Loader2 className="size-3.5 animate-spin" aria-hidden />}
        {state === "error" && <TriangleAlert className="size-3" aria-hidden />}
      </span>
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-xs text-muted-foreground">{detail}</p>
      </div>
    </li>
  )
}
