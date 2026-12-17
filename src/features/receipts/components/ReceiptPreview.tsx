import { ArrowRight, FileText, ImageIcon, X } from "lucide-react"

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/shared/components/attachment"
import { Button } from "@/shared/components/button"
import { Card, CardContent } from "@/shared/components/card"
import type { ReceiptStatus } from "@/features/receipts/service/api"

type ReceiptPreviewProps = {
  // The selected receipt file; its name, size and type are shown in the card
  file: File
  // Status of the stored receipt; null until the upload finishes
  receiptStatus: ReceiptStatus | null
  // True while the file is uploading; disables the extract button
  isUploading: boolean
  // Upload error message shown below the card; null or omitted means no error
  error?: string | null
  // Called when the user clicks the X to discard the selected receipt
  onRemove: () => void
  // Called when the user clicks "Extract receipt details"
  onExtract: () => void
}

function formatSize(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`
}

export function ReceiptPreview({
  file,
  receiptStatus,
  isUploading,
  error = null,
  onRemove,
  onExtract,
}: ReceiptPreviewProps) {
  const isImage = file.type.startsWith("image/")
  const isUploaded = receiptStatus !== null
  const statusText = isUploading
    ? "Uploading..."
    : error
      ? "Upload failed"
      : "Ready to process"

  return (
    <Card className="h-full p-3">
      <CardContent className="flex flex-col gap-4 px-3 py-6">
        <Attachment
          state="done"
          className="w-full border-border bg-muted/40 p-3"
        >
          <AttachmentMedia className="size-11 border bg-white text-blue-500">
            {isImage ? <ImageIcon /> : <FileText />}
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle className="font-semibold">{file.name}</AttachmentTitle>
            <AttachmentDescription>
              {formatSize(file.size)} · {statusText}
            </AttachmentDescription>
          </AttachmentContent>
          <AttachmentActions>
            <AttachmentAction onClick={onRemove} aria-label="Remove receipt">
              <X />
            </AttachmentAction>
          </AttachmentActions>
        </Attachment>

        <div className="flex justify-end">
          <Button
            type="button"
            size="lg"
            className="bg-blue-600 font-semibold text-white hover:bg-blue-700"
            disabled={!isUploaded || isUploading}
            onClick={onExtract}
          >
            Extract receipt details
            <ArrowRight data-icon="inline-end" />
          </Button>
        </div>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
