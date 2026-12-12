import { useReceiptFlow } from "@/features/receipts/hooks/useReceiptFlow"
import { ReceiptDropzone } from "@/features/receipts/components/ReceiptDropzone"
import { ReceiptPreview } from "@/features/receipts/components/ReceiptPreview"
import { ReceiptReview } from "@/features/receipts/components/ReceiptReview"
import { ReceiptProcessing } from "@/features/receipts/components/ReceiptProcessing"
import {
  UploadHeader,
  WhatHappensNext,
} from "@/features/receipts/components/UploadIntro"

function App() {
  const {
    file,
    receipt,
    isUploading,
    isExtracting,
    structured,
    reviewOpened,
    extractStarted,
    error,
    reset,
    handleFileAccepted,
    handleExtract,
  } = useReceiptFlow()

  if (file && structured && reviewOpened) {
    return (
      <div className="mx-auto max-w-5xl p-6">
        <UploadHeader
          currentStep={3}
          title="Review extracted details"
          description="Check the information before adding it to your transactions."
        />
        <ReceiptReview
          file={file}
          data={structured}
          // TODO: persist the confirmed values once a save endpoint exists
          onConfirm={() => {}}
          onCancel={reset}
        />
      </div>
    )
  }

  if (file && receipt && extractStarted) {
    return (
      <div className="mx-auto max-w-5xl p-6">
        <UploadHeader
          currentStep={2}
          title="Processing receipt"
          description="We're turning your receipt into organized transaction data."
        />
        <ReceiptProcessing
          file={file}
          status={structured ? "done" : isExtracting ? "processing" : "error"}
          textExtracted={receipt.status === "extracted" || receipt.status === "structured"}
          error={error}
          onRetry={handleExtract}
          onCancel={reset}
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl p-6">
      <UploadHeader />
      <div className="grid gap-5 md:grid-cols-[1.3fr_1fr]">
        {file ? (
          <ReceiptPreview
            file={file}
            receiptStatus={receipt?.status ?? null}
            isUploading={isUploading}
            error={error}
            onRemove={reset}
            onExtract={handleExtract}
          />
        ) : (
          <ReceiptDropzone onFileAccepted={handleFileAccepted} />
        )}
        <WhatHappensNext />
      </div>
    </div>
  )
}

export default App
