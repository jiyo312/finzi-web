import { ArrowUp } from "lucide-react"
import { useId, useState } from "react"
import { SuggestedQuestions } from "@/features/chat/components/SuggestedQuestions"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/shared/components/input-group"

type ChatComposerProps = {
  // Called with the trimmed message when the user sends one
  onSend: (text: string) => void
  // Whether to show the suggested questions above the input
  showSuggestions: boolean
  // True while Finzi is answering: the draft is kept, but nothing can be sent
  isSending: boolean
}

// The bottom of the chat: the suggested questions, the message input with its send
// button, and a note on which data Finzi uses. It keeps the draft until it is sent.
export function ChatComposer({ onSend, showSuggestions, isSending }: ChatComposerProps) {
  const [draft, setDraft] = useState("")
  // Links the note under the input to it, for screen readers
  const noteId = useId()

  function send(value: string) {
    const text = value.trim()
    if (!text || isSending) return
    onSend(text)
    setDraft("")
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        send(draft)
      }}
      className="w-full px-4 pb-3 sm:px-6"
    >
      {showSuggestions && <SuggestedQuestions onSelect={send} />}
      <InputGroup className="rounded-2xl bg-white">
        <InputGroupTextarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          // Enter sends, Shift+Enter adds a line
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault()
              send(draft)
            }
          }}
          placeholder="Ask anything about your money…"
          aria-label="Message Finzi"
          aria-describedby={noteId}
          className="max-h-40 min-h-10"
        />
        <InputGroupAddon align="block-end" className="p-2">
          <InputGroupButton
            type="submit"
            variant="default"
            size="icon-sm"
            disabled={!draft.trim() || isSending}
            className="ml-auto bg-blue-600 text-white hover:bg-blue-700"
          >
            <ArrowUp aria-hidden />
            <span className="sr-only">Send</span>
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <p id={noteId} className="mt-2 text-center text-xs text-muted-foreground">
        Finzi only uses the receipts and transactions you've added.
      </p>
    </form>
  )
}
