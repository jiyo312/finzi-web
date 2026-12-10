import { useState } from "react"

import { ReceiptDropzone } from "@/features/receipts/components/ReceiptDropzone"
import { ReceiptPreview } from "@/features/receipts/components/ReceiptPreview"

function App() {
  const [file, setFile] = useState<File | null>(null)

  return (
    <div className="mx-auto max-w-3xl p-6">
      {file ? (
        <ReceiptPreview
          file={file}
          onRemove={() => setFile(null)}
          onAnalyze={(f) => console.log("analyze", f)}
        />
      ) : (
        <ReceiptDropzone onFileAccepted={setFile} />
      )}
    </div>
  )
}

export default App
