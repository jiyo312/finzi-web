import { ArrowUp, Sparkles } from "lucide-react"
import { useState } from "react"
import { Bubble, BubbleContent } from "@/shared/components/bubble"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/shared/components/input-group"
import { Message, MessageAvatar, MessageContent } from "@/shared/components/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/shared/components/message-scroller"

type ChatMessage = { id: string; role: "user" | "assistant"; text: string }

const GREETING: ChatMessage = {
  id: "greeting",
  role: "assistant",
  text: "Hi, I'm Finzi. Ask me anything about your money.",
}

// The conversation with Finzi, built from the shadcn chat parts: MessageScroller keeps the
// newest message in view, Message and Bubble draw each message, and InputGroup is the
// composer. The API has no chat endpoint yet, so Finzi answers with a notice. Replace the
// notice in send() with the API call once the endpoint exists.
export function ChatBox() {
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING])
  const [draft, setDraft] = useState("")

  function send() {
    const text = draft.trim()
    if (!text) return
    const id = crypto.randomUUID()
    setMessages((m) => [
      ...m,
      { id: `${id}-user`, role: "user", text },
      {
        id: `${id}-assistant`,
        role: "assistant",
        text: "Answering questions isn't available yet. Your totals and recent transactions are in the panel on the right.",
      },
    ])
    setDraft("")
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <MessageScrollerProvider>
        <MessageScroller>
          <MessageScrollerViewport>
            <MessageScrollerContent className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-8">
              {messages.map((message) => (
                <MessageScrollerItem
                  key={message.id}
                  messageId={message.id}
                  scrollAnchor={message.role === "user"}
                >
                  <Message align={message.role === "user" ? "end" : "start"}>
                    {message.role === "assistant" && (
                      <MessageAvatar className="size-8 self-start rounded-lg bg-blue-600 text-white">
                        <Sparkles className="size-4" aria-hidden />
                      </MessageAvatar>
                    )}
                    <MessageContent>
                      {/* The user's bubble uses the app's light blue instead of the
                          theme's near-black primary */}
                      <Bubble variant={message.role === "user" ? "default" : "ghost"}>
                        <BubbleContent
                          className={
                            message.role === "user"
                              ? "bg-[#eaf2ff]! whitespace-pre-wrap text-[#1765df]!"
                              : "whitespace-pre-wrap"
                          }
                        >
                          {message.text}
                        </BubbleContent>
                      </Bubble>
                    </MessageContent>
                  </Message>
                </MessageScrollerItem>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          send()
        }}
        className="mx-auto w-full max-w-2xl px-4 pb-4 sm:px-8"
      >
        <InputGroup className="rounded-2xl bg-white shadow-sm">
          <InputGroupTextarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            // Enter sends, Shift+Enter adds a line
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault()
                send()
              }
            }}
            placeholder="Ask anything about your money…"
            aria-label="Message Finzi"
            className="max-h-40 min-h-10"
          />
          <InputGroupAddon align="block-end" className="p-2">
            <InputGroupButton
              type="submit"
              variant="default"
              size="icon-sm"
              disabled={!draft.trim()}
              className="ml-auto bg-blue-600 text-white hover:bg-blue-700"
            >
              <ArrowUp aria-hidden />
              <span className="sr-only">Send</span>
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </form>
    </div>
  )
}
