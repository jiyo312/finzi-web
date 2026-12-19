import { useState } from "react"
import { AssistantMessage } from "@/features/chat/components/AssistantMessage"
import { ChatComposer } from "@/features/chat/components/ChatComposer"
import { Greeting } from "@/features/chat/components/Greeting"
import { UserMessage } from "@/features/chat/components/UserMessage"
import { listTransactions } from "@/features/receipts/service/api"
import { AddTransactionForm } from "@/features/transactions/components/AddTransactionForm"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/shared/components/message-scroller"
import { useAsyncList } from "@/shared/lib/useAsyncList"

type ChatMessage = { id: string; role: "user" | "assistant"; text: string }

// The most transactions the API returns in one page. The greeting counts this one page,
// so with more than this it shows "200+".
const COUNT_LIMIT = 200

// Defined outside the component so the hook doesn't reload on every render
const loadTransactions = () => listTransactions(COUNT_LIMIT)

// The conversation with Finzi, built from the shadcn chat parts: MessageScroller keeps the
// newest message in view, AssistantMessage and UserMessage draw each message, and
// ChatComposer is the input. The API has no chat endpoint yet, so Finzi answers with a
// notice. Replace the notice in send() with the API call once the endpoint exists.
export function ChatBox() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isAdding, setIsAdding] = useState(false)
  const transactions = useAsyncList(loadTransactions)

  const hasData = transactions.items.length > 0
  // Suggestions are for starting a conversation about data that exists
  const showSuggestions = messages.length === 0 && hasData

  // Adds the user's message and Finzi's reply to the conversation
  function send(text: string) {
    const id = crypto.randomUUID()
    setMessages((m) => [
      ...m,
      { id: `${id}-user`, role: "user", text },
      {
        id: `${id}-assistant`,
        role: "assistant",
        text: "Answering questions isn't available yet. You can see your spending on the Transactions page in the meantime.",
      },
    ])
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <MessageScrollerProvider>
        <MessageScroller>
          <MessageScrollerViewport>
            <MessageScrollerContent className="w-full px-4 py-6 sm:px-6">
              <MessageScrollerItem messageId="greeting">
                <Greeting
                  transactions={transactions.items}
                  countLimit={COUNT_LIMIT}
                  isLoading={transactions.isLoading}
                  error={transactions.error}
                  onAddTransaction={() => setIsAdding(true)}
                />
              </MessageScrollerItem>
              {messages.map((message) => (
                <MessageScrollerItem
                  key={message.id}
                  messageId={message.id}
                  scrollAnchor={message.role === "user"}
                >
                  {message.role === "assistant" ? (
                    <AssistantMessage>{message.text}</AssistantMessage>
                  ) : (
                    <UserMessage>{message.text}</UserMessage>
                  )}
                </MessageScrollerItem>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>
      <ChatComposer onSend={send} showSuggestions={showSuggestions} />
      {isAdding && (
        <AddTransactionForm open onOpenChange={setIsAdding} onSaved={transactions.reload} />
      )}
    </div>
  )
}
