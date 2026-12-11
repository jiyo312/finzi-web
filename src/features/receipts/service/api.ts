const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000"

export type UploadedReceipt = {
  id: string
  key: string
  filename: string
  content_type: string
  size: number
}

export async function uploadReceipt(file: File): Promise<UploadedReceipt> {
  const body = new FormData()
  body.append("file", file)

  let response: Response
  try {
    response = await fetch(`${API_URL}/api/v1/receipts`, { method: "POST", body })
  } catch {
    throw new Error("Can't reach the server. Please try again.")
  }

  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new Error(
      typeof error?.detail === "string" ? error.detail : "Upload failed. Please try again."
    )
  }

  return response.json()
}
