import { useReducer, useRef } from "react"

import {
  extractReceipt,
  getReceipt,
  uploadReceipt,
} from "@/features/receipts/service/api"
import {
  initialReceiptState,
  receiptReducer,
} from "@/features/receipts/state/receiptReducer"

export function useReceiptFlow() {
  const [state, dispatch] = useReducer(receiptReducer, initialReceiptState)
  // Lets us ignore the result of an upload the user already removed
  const attempt = useRef(0)

  function reset() {
    attempt.current += 1
    dispatch({ type: "reset" })
  }

  // Choosing or dropping a receipt: POST /receipts, then GET /receipts/{id}
  async function handleFileAccepted(f: File) {
    const current = ++attempt.current
    dispatch({ type: "upload_started", file: f })
    try {
      const uploaded = await uploadReceipt(f)
      const detail = await getReceipt(uploaded.id)
      if (current === attempt.current) {
        dispatch({ type: "upload_succeeded", receipt: detail })
      }
    } catch (e) {
      if (current === attempt.current) {
        dispatch({
          type: "upload_failed",
          error: e instanceof Error ? e.message : "Upload failed. Please try again.",
        })
      }
    }
  }

  // Clicking "Extract receipt details": POST /receipts/{id}/extract
  async function handleExtract() {
    const { receipt } = state
    if (!receipt) return
    const current = attempt.current
    dispatch({ type: "extract_started" })
    try {
      const result = await extractReceipt(receipt.id)
      if (current === attempt.current) {
        dispatch({ type: "extract_succeeded", status: result.status })
      }
    } catch (e) {
      if (current === attempt.current) {
        dispatch({
          type: "extract_failed",
          error: e instanceof Error ? e.message : "Extraction failed. Please try again.",
        })
      }
    }
  }

  return { ...state, reset, handleFileAccepted, handleExtract }
}
