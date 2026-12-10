import { useEffect, useState } from "react"
import { FileText, ImageIcon, Sparkles, X } from "lucide-react"

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

type ReceiptPreviewProps = {
  file: File
  onRemove: () => void
  onAnalyze?: (file: File) => void
}

function formatSize(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`
}

function getTypeLabel(file: File) {
  const ext = file.name.split(".").pop()
  return (ext || file.type.split("/")[1] || "FILE").toUpperCase()
}

export function ReceiptPreview({ file, onRemove, onAnalyze }: ReceiptPreviewProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const isImage = file.type.startsWith("image/")

  useEffect(() => {
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Upload Receipt</CardTitle>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <Attachment state="done" className="w-full border-0 border-b rounded-none pb-4">
          <AttachmentMedia className="bg-transparent text-blue-500">
            {isImage ? <ImageIcon /> : <FileText />}
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{file.name}</AttachmentTitle>
            <AttachmentDescription>
              {getTypeLabel(file)} · {formatSize(file.size)}
            </AttachmentDescription>
          </AttachmentContent>
          <AttachmentActions>
            <AttachmentAction onClick={onRemove} aria-label="Remove receipt">
              <X />
            </AttachmentAction>
          </AttachmentActions>
        </Attachment>

        <div className="flex h-96 items-center justify-center overflow-hidden rounded-2xl border bg-muted">
          {previewUrl &&
            (isImage ? (
              <img
                src={previewUrl}
                alt={`Preview of ${file.name}`}
                className="h-full w-full object-contain"
              />
            ) : (
              <iframe
                src={previewUrl}
                title={`Preview of ${file.name}`}
                className="h-full w-full"
              />
            ))}
        </div>

        <Button type="button" size="lg" onClick={() => onAnalyze?.(file)}>
          <Sparkles data-icon="inline-start" />
          Analyze Receipt with AI
        </Button>

        <p className="text-sm text-muted-foreground">
          Upload one receipt at a time. JPG, PNG or PDF · Max 10 MB.
        </p>
      </CardContent>
    </Card>
  )
}
