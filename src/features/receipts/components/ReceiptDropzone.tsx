import { useDropzone, type FileRejection } from "react-dropzone"
import { ArrowUp } from "lucide-react"

import { Button } from "@/shared/components/button"
import { Card, CardContent } from "@/shared/components/card"
import { Input } from "@/shared/components/input"
import { cn } from "@/shared/lib/utils"

const MAX_SIZE = 10 * 1024 * 1024 // 10 MB

type ReceiptDropzoneProps = {
  onFileAccepted?: (file: File) => void
}

export function ReceiptDropzone({ onFileAccepted }: ReceiptDropzoneProps) {
  // Configure the dropzone: JPG/PNG/PDF only, max 10 MB, a single file.
  // Clicks and keys don't open the picker; only the button does (via open).
  // Accepted drops pass the first file to the optional onFileAccepted callback.
  const { getRootProps, getInputProps, isDragActive, open, fileRejections } =
    useDropzone({
      accept: {
        "image/jpeg": [".jpg", ".jpeg"],
        "image/png": [".png"],
        "application/pdf": [".pdf"],
      },
      maxSize: MAX_SIZE,
      multiple: false,
      noClick: true, // only the button opens the file picker
      noKeyboard: true,
      onDropAccepted: (files) => onFileAccepted?.(files[0]),
    })

  // Render the drop area (highlighted while dragging), the hidden file input,
  // the "Choose receipt" button, and the first rejection message if any
  return (
    <Card className="h-full p-3">
      <CardContent className="h-full px-0">
        <div
          {...getRootProps()}
          className={cn(
            "flex h-full min-h-80 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-blue-200 bg-white px-6 py-10 text-center transition-colors",
            isDragActive && "border-blue-400 bg-blue-50"
          )}
        >
          <Input {...getInputProps()} className="hidden" />
          <div className="mb-3 flex size-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <ArrowUp className="size-6" aria-hidden />
          </div>
          <p className="text-base font-semibold">Drop your receipt here</p>
          <p className="mb-2 text-xs text-muted-foreground">
            or browse files from your device
          </p>
          <Button
            type="button"
            size="lg"
            className="bg-blue-600 font-semibold text-white hover:bg-blue-700"
            onClick={open}
          >
            Choose receipt
          </Button>
          <p className="mt-3 text-xs text-muted-foreground/80">
            PNG, JPG or PDF · Up to 10 MB · One receipt at a time
          </p>
          {fileRejections.length > 0 && (
            <p role="alert" className="text-sm text-destructive">
              {describeRejection(fileRejections[0])}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

function describeRejection({ file, errors }: FileRejection) {
  // Use the first error's code to pick the rejection reason
  const code = errors[0]?.code

  // Show a specific message for oversize and wrong-type files
  if (code === "file-too-large") return `${file.name} is larger than 10 MB.`
  if (code === "file-invalid-type") return `${file.name} must be a JPG, PNG or PDF.`

  // Fall back to the library's message, or a generic one
  return errors[0]?.message ?? "This file can't be uploaded."
}
