import { Check, Lock } from "lucide-react"

import { Card, CardContent } from "@/shared/components/card"
import { cn } from "@/shared/lib/utils"

const STEPS = ["Upload", "Extract", "Review"]

type UploadHeaderProps = {
  currentStep?: number
  title?: string
  description?: string
}

export function UploadHeader({
  currentStep = 1,
  title = "Upload receipt",
  description = "Add a receipt and let AI organize the details for you.",
}: UploadHeaderProps) {
  return (
    <div className="mb-6">
      <p className="text-xs font-bold tracking-wider text-blue-600 uppercase">
        Receipt workflow
      </p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight">{title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>

      <ol className="mx-auto mt-6 flex max-w-2xl items-start">
        {STEPS.map((label, i) => {
          const step = i + 1
          const done = step < currentStep
          const current = step === currentStep
          return (
            <li key={label} className="contents">
              <div className="flex w-16 flex-col items-center gap-2">
                <span
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground",
                    (done || current) && "bg-blue-600 text-white"
                  )}
                >
                  {done ? <Check className="size-4" /> : step}
                </span>
                <span
                  className={cn(
                    "text-xs font-semibold text-muted-foreground",
                    (done || current) && "text-blue-600"
                  )}
                >
                  {label}
                </span>
              </div>
              {step < STEPS.length && (
                <span
                  className={cn(
                    "mx-3 mt-4 h-0.5 flex-1 bg-border",
                    done && "bg-blue-600"
                  )}
                />
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

const NEXT_STEPS = [
  { title: "Read the receipt", text: "We detect text, merchant and totals." },
  {
    title: "Extract the details",
    text: "Items, quantities, prices and date are organized.",
  },
  {
    title: "Review before saving",
    text: "You stay in control. Confirm or edit the extracted data.",
  },
]

export function WhatHappensNext() {
  return (
    <Card className="h-full p-3">
      <CardContent className="px-3 py-2">
        <h2 className="mb-4 text-base font-semibold">What happens next?</h2>
        <ul className="space-y-4">
          {NEXT_STEPS.map((s) => (
            <li key={s.title} className="flex gap-3">
              <span className="flex size-6 flex-none items-center justify-center rounded-md bg-emerald-50 text-emerald-600">
                <Check className="size-3.5" aria-hidden />
              </span>
              <div className="text-xs leading-relaxed text-muted-foreground">
                <p className="text-sm font-semibold text-foreground">{s.title}</p>
                {s.text}
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-3 text-xs text-blue-900/80">
          <Lock className="size-3.5 flex-none" aria-hidden />
          Your receipts are private and associated with your account.
        </div>
      </CardContent>
    </Card>
  )
}
