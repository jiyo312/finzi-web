import { useEffect, useReducer, useRef } from "react"

import {
  createTransaction,
  extractReceipt,
  getReceipt,
  structureReceipt,
  uploadReceipt,
  type ReviewedReceipt,
} from "@/features/receipts/service/api"
import {
  initialReceiptState,
  receiptReducer,
} from "@/features/receipts/state/receiptReducer"
import { getDefaultCurrencyCode } from "@/features/settings/service/preferences"

// How long both processing steps stay marked done before the review form opens
const REVIEW_DELAY_MS = 2000

export function useReceiptFlow() {
  const [state, dispatch] = useReducer(receiptReducer, initialReceiptState)
  // Lets us ignore the result of an upload the user already removed
  const attempt = useRef(0)
  // Pending timer that opens the review form after structuring succeeds
  const reviewTimer = useRef<number | undefined>(undefined)

  // Clear a pending review timer when the component using the hook unmounts
  useEffect(() => () => window.clearTimeout(reviewTimer.current), [])

  function reset() {
    attempt.current += 1
    window.clearTimeout(reviewTimer.current)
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

  // Clicking "Extract receipt details": POST /receipts/{id}/extract (OCR),
  // then POST /receipts/{id}/structure (LLM) to get the fields to review
  async function handleExtract() {
    const { receipt } = state
    if (!receipt) return
    const current = attempt.current
    dispatch({ type: "extract_started" })

    // Run OCR unless it already succeeded, so a retry only repeats structuring
    if (receipt.status === "uploaded" || receipt.status === "failed") {
      try {
        const result = await extractReceipt(receipt.id)
        if (current !== attempt.current) return
        dispatch({ type: "extract_succeeded", status: result.status })
      } catch (e) {
        if (current === attempt.current) {
          dispatch({
            type: "extract_failed",
            error: e instanceof Error ? e.message : "Extraction failed. Please try again.",
          })
        }
        return
      }
    }

    // Structure the extracted text; a "failed" status in the response is an error
    try {
      const result = await structureReceipt(receipt.id, getDefaultCurrencyCode())
      if (current !== attempt.current) return
      if (result.status === "failed" || !result.data) {
        dispatch({
          type: "structure_failed",
          error: result.error ?? "Couldn't read the receipt details. Please try again.",
        })
        return
      }
      dispatch({ type: "structure_succeeded", structured: result.data })

      // Keep both steps visibly done for a moment, then open the review form
      reviewTimer.current = window.setTimeout(() => {
        if (current === attempt.current) dispatch({ type: "review_opened" })
      }, REVIEW_DELAY_MS)
    } catch (e) {
      if (current === attempt.current) {
        dispatch({
          type: "structure_failed",
          error: e instanceof Error ? e.message : "Structuring failed. Please try again.",
        })
      }
    }
  }

  // Confirming the review: POST /transactions with the edited values.
  // On success savedTransaction is set, which the screen shows as the success step.
  async function handleConfirm(values: ReviewedReceipt) {
    const { receipt } = state
    if (!receipt || state.isSaving) return
    const current = attempt.current
    dispatch({ type: "save_started" })
    try {
      const transaction = await createTransaction({
        receipt_id: receipt.id,
        currency_id: values.currency_id,
        currency_inference_reason: values.currency_inference_reason,
        merchant: values.merchant,
        transaction_date: values.transaction_date,
        // amount is the reviewed line total and is stored as sent. A null quantity is
        // left for the API to handle, which also derives the unit price and the total.
        items: values.items.map((item) => ({
          item_name: item.name,
          quantity: item.quantity,
          amount: item.amount,
        })),
      })
      // Show the success screen; the user calls reset to start the next receipt
      if (current === attempt.current) dispatch({ type: "save_succeeded", transaction })
    } catch (e) {
      if (current === attempt.current) {
        dispatch({
          type: "save_failed",
          error: e instanceof Error ? e.message : "Couldn't save the transaction. Please try again.",
        })
      }
    }
  }

  return { ...state, reset, handleFileAccepted, handleExtract, handleConfirm }
}
