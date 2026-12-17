import { useReceiptFlow } from "@/features/receipts/hooks/useReceiptFlow"
import { ReceiptDropzone } from "@/features/receipts/components/ReceiptDropzone"
import { ReceiptPreview } from "@/features/receipts/components/ReceiptPreview"
import { ReceiptReview } from "@/features/receipts/components/ReceiptReview"
import { ReceiptProcessing } from "@/features/receipts/components/ReceiptProcessing"
import { ReceiptSaved } from "@/features/receipts/components/ReceiptSaved"
import {
  UploadHeader,
  WhatHappensNext,
} from "@/features/receipts/components/UploadIntro"

// The upload flow: choose a file, process it, review the details, then save
export function UploadPage() {
  const {
    file,
    receipt,
    isUploading,
    isExtracting,
    structured,
    reviewOpened,
    extractStarted,
    isSaving,
    savedTransaction,
    error,
    reset,
    handleFileAccepted,
    handleExtract,
    handleConfirm,
  } = useReceiptFlow()

  if (savedTransaction) {
    return (
      <>
        <UploadHeader
          // Past the last step, so all three steps show as done
          currentStep={4}
          title="Transaction saved"
          description="Your receipt details were saved as a transaction."
        />
        <ReceiptSaved transaction={savedTransaction} onDone={reset} />
      </>
    )
  }

  if (file && structured && reviewOpened) {
    return (
      <>
        <UploadHeader
          currentStep={3}
          title="Review extracted details"
          description="Check the information before adding it to your transactions."
        />
        <ReceiptReview
          file={file}
          data={structured}
          onConfirm={handleConfirm}
          onCancel={reset}
          isSaving={isSaving}
          error={error}
        >
          <ReceiptReview.Preview />
          <ReceiptReview.Details>
            <ReceiptReview.Title>Transaction details</ReceiptReview.Title>
            <ReceiptReview.Fields />
            <ReceiptReview.Category />
            <ReceiptReview.Currency />
            <ReceiptReview.Items />
            <ReceiptReview.Actions />
          </ReceiptReview.Details>
        </ReceiptReview>
      </>
    )
  }

  if (file && receipt && extractStarted) {
    return (
      <>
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
      </>
    )
  }

  return (
    <>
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
    </>
  )
}
