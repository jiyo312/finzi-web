import type {
  ReceiptDetail,
  StructuredReceipt,
  Transaction,
} from "@/features/receipts/service/api"

export type ReceiptState = {
  file: File | null
  // Set after the upload; its status is "uploaded", "extracted", "structured" or "failed"
  receipt: ReceiptDetail | null
  isUploading: boolean
  isExtracting: boolean
  // The structured fields to review; set once /structure succeeds
  structured: StructuredReceipt | null
  // Whether the review form is shown; set shortly after structuring finishes,
  // so the user first sees both processing steps marked done
  reviewOpened: boolean
  // Whether the user has clicked "Extract receipt details" (shows the processing screen)
  extractStarted: boolean
  // True while the confirmed transaction is being saved
  isSaving: boolean
  // The transaction the API saved; set once the user's confirmation succeeds
  savedTransaction: Transaction | null
  error: string | null
}

export type ReceiptAction =
  | { type: "upload_started"; file: File }
  | { type: "upload_succeeded"; receipt: ReceiptDetail }
  | { type: "upload_failed"; error: string }
  | { type: "extract_started" }
  | { type: "extract_succeeded"; status: ReceiptDetail["status"] }
  | { type: "structure_succeeded"; structured: StructuredReceipt }
  | { type: "structure_failed"; error: string }
  | { type: "extract_failed"; error: string }
  | { type: "review_opened" }
  | { type: "save_started" }
  | { type: "save_succeeded"; transaction: Transaction }
  | { type: "save_failed"; error: string }
  | { type: "reset" }

export const initialReceiptState: ReceiptState = {
  file: null,
  receipt: null,
  isUploading: false,
  isExtracting: false,
  structured: null,
  reviewOpened: false,
  extractStarted: false,
  isSaving: false,
  savedTransaction: null,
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
        structured: null,
        reviewOpened: false,
        error: null,
      }
    case "extract_succeeded":
      // Keep isExtracting true: /structure runs next, and the processing screen
      // must keep showing progress until it finishes or fails
      return {
        ...state,
        receipt: state.receipt && { ...state.receipt, status: action.status },
      }
    case "structure_succeeded":
      return {
        ...state,
        receipt: state.receipt && { ...state.receipt, status: "structured" },
        structured: action.structured,
        isExtracting: false,
      }
    case "structure_failed":
      // The receipt stays "extracted", so a retry only repeats the structuring step
      return { ...state, error: action.error, isExtracting: false }
    case "extract_failed":
      return {
        ...state,
        receipt: state.receipt && { ...state.receipt, status: "failed" },
        error: action.error,
        isExtracting: false,
      }
    case "review_opened":
      return { ...state, reviewOpened: true }
    case "save_started":
      return { ...state, isSaving: true, error: null }
    case "save_succeeded":
      return { ...state, isSaving: false, savedTransaction: action.transaction }
    case "save_failed":
      // The review form stays open with the user's edits so they can retry
      return { ...state, isSaving: false, error: action.error }
    case "reset":
      return initialReceiptState
  }
}
