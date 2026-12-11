import { useState } from "react"

import { uploadReceipt } from "@/features/receipts/service/api"
import { ReceiptDropzone } from "@/features/receipts/components/ReceiptDropzone"
import { ReceiptPreview } from "@/features/receipts/components/ReceiptPreview"

function App() {
  const [file, setFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isDone, setIsDone] = useState(false)

  function reset() {
    setFile(null)
    setError(null)
    setIsDone(false)
  }

  async function handleUpload(f: File) {
    setIsUploading(true)
    setError(null)
    try {
      await uploadReceipt(f)
      setIsDone(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed. Please try again.")
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl p-6">
      {file ? (
        <ReceiptPreview
          file={file}
          onRemove={reset}
          onUpload={handleUpload}
          isUploading={isUploading}
          error={error}
          isDone={isDone}
        />
      ) : (
        <ReceiptDropzone onFileAccepted={setFile} />
      )}
    </div>
  )
}

export default App
