import { useDropzone, type FileRejection } from "react-dropzone"
import { ImageUp, Upload } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

const MAX_SIZE = 10 * 1024 * 1024 // 10 MB

type ReceiptDropzoneProps = {
  onFileAccepted?: (file: File) => void
}

export function ReceiptDropzone({ onFileAccepted }: ReceiptDropzoneProps) {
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

  return (
    <Card className="border-0 bg-transparent shadow-none ring-0">
      <CardHeader>
        <CardTitle>Add a grocery expense</CardTitle>
        <CardDescription>
          Upload your receipt and let AI automatically record your expenses.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div
          {...getRootProps()}
          className={cn(
            "flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-blue-400 px-6 py-12 text-center transition-colors",
            isDragActive && "bg-blue-50"
          )}
        >
          <Input {...getInputProps()} className="hidden" />
          <ImageUp className="size-6 text-blue-500" aria-hidden />
          <p className="text-lg font-semibold">Upload your receipt</p>
          <p className="text-sm text-muted-foreground">
            {isDragActive
              ? "Drop your receipt here"
              : "Drag and drop your receipt here or browse files"}
          </p>
          <Button type="button" size="lg" onClick={open}>
            <Upload data-icon="inline-start" />
            Choose Receipt
          </Button>
          <p className="text-xs text-muted-foreground">
            JPG, PNG or PDF · Max 10 MB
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
  const code = errors[0]?.code
  if (code === "file-too-large") return `${file.name} is larger than 10 MB.`
  if (code === "file-invalid-type") return `${file.name} must be a JPG, PNG or PDF.`
  return errors[0]?.message ?? "This file can't be uploaded."
}
