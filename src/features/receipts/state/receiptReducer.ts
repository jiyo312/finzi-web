import type { ReceiptDetail } from "@/features/receipts/service/api"

export type ReceiptState = {
  file: File | null
  // Set after the upload; its status is "uploaded", "extracted" or "failed"
  receipt: ReceiptDetail | null
  isUploading: boolean
  isExtracting: boolean
  // Whether the user has clicked "Extract receipt details" (shows the processing screen)
  extractStarted: boolean
  error: string | null
}

export type ReceiptAction =
  | { type: "upload_started"; file: File }
  | { type: "upload_succeeded"; receipt: ReceiptDetail }
  | { type: "upload_failed"; error: string }
  | { type: "extract_started" }
  | { type: "extract_succeeded"; status: ReceiptDetail["status"] }
  | { type: "extract_failed"; error: string }
  | { type: "reset" }

export const initialReceiptState: ReceiptState = {
  file: null,
  receipt: null,
  isUploading: false,
  isExtracting: false,
  extractStarted: false,
  error: null,
}

export function receiptReducer(
  state: ReceiptState,
  action: ReceiptAction
): ReceiptState {
  switch (action.type) {
    case "upload_started":
      return {
        ...state,
        file: action.file,
        receipt: null,
        error: null,
        isUploading: true,
      }
    case "upload_succeeded":
      return { ...state, receipt: action.receipt, isUploading: false }
    case "upload_failed":
      return { ...state, error: action.error, isUploading: false }
    case "extract_started":
      return {
        ...state,
        extractStarted: true,
        isExtracting: true,
        error: null,
      }
    case "extract_succeeded":
      return {
        ...state,
        receipt: state.receipt && { ...state.receipt, status: action.status },
        isExtracting: false,
      }
    case "extract_failed":
      return {
        ...state,
        receipt: state.receipt && { ...state.receipt, status: "failed" },
        error: action.error,
        isExtracting: false,
      }
    case "reset":
      return initialReceiptState
  }
}
