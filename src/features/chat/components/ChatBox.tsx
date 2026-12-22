import { useState } from "react"
import { AssistantMessage } from "@/features/chat/components/AssistantMessage"
import { ChatComposer } from "@/features/chat/components/ChatComposer"
import { ConversationPicker } from "@/features/chat/components/ConversationPicker"
import { FileDownload } from "@/features/chat/components/FileDownload"
import { Greeting } from "@/features/chat/components/Greeting"
import { UserMessage } from "@/features/chat/components/UserMessage"
import { useChat } from "@/features/chat/hooks/useChat"
import { listTransactions } from "@/features/receipts/service/api"
import { AddTransactionForm } from "@/features/transactions/components/AddTransactionForm"
import { Button } from "@/shared/components/button"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/shared/components/message-scroller"
import { Skeleton } from "@/shared/components/skeleton"
import { useAsyncList } from "@/shared/lib/useAsyncList"

// The most transactions the API returns in one page. The greeting counts this one page,
// so with more than this it shows "200+".
const COUNT_LIMIT = 200

// Defined outside the component so the hook doesn't reload on every render
const loadTransactions = () => listTransactions(COUNT_LIMIT)

// The conversation with Finzi, built from the shadcn chat parts: ConversationPicker switches
// between chats and starts a new one, MessageScroller keeps the newest message in view,
// AssistantMessage and UserMessage draw each message, and ChatComposer is the input.
// useChat holds the state and talks to the API. Tables and charts that come with an answer
// aren't drawn yet; the answer's text stands on its own.
export function ChatBox() {
  const chat = useChat()
  const [isAdding, setIsAdding] = useState(false)
  const transactions = useAsyncList(loadTransactions)
  const hasData = transactions.items.length > 0
  // Suggestions are for starting a conversation about data that exists
  const showSuggestions = chat.messages.length === 0 && !chat.isLoadingMessages && hasData

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ConversationPicker
        conversations={chat.conversations}
        isLoading={chat.isLoadingConversations}
        activeId={chat.activeId}
        onSelect={chat.select}
        onNewChat={chat.newChat}
        onDelete={chat.remove}
        disabled={chat.isSending || chat.isLoadingMessages || chat.isCreating}
      />
      {chat.error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 border-b bg-destructive/5 px-4 py-2 text-sm text-destructive sm:px-6"
        >
          <span>{chat.error}</span>
          {chat.conversations.length === 0 && !chat.isLoadingConversations && (
            <Button type="button" variant="outline" size="sm" onClick={chat.reloadConversations}>
              Retry
            </Button>
          )}
        </div>
      )}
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
              {chat.isLoadingMessages && (
                <MessageScrollerItem messageId="loading">
                  <div className="space-y-3" role="status" aria-label="Loading messages">
                    <Skeleton className="h-10 w-2/3" />
                    <Skeleton className="ml-auto h-10 w-1/2" />
                  </div>
                </MessageScrollerItem>
              )}
              {chat.messages.map((message) => (
                <MessageScrollerItem
                  key={message.id}
                  messageId={message.id}
                  scrollAnchor={message.role === "user"}
                >
                  {message.role === "assistant" ? (
                    <AssistantMessage>
                      {message.isError ? (
                        <span className="text-destructive">{message.text}</span>
                      ) : (
                        message.text
                      )}
                      {message.link && (
                        <FileDownload link={message.link} label={message.linkLabel} />
                      )}
                    </AssistantMessage>
                  ) : (
                    <UserMessage>{message.text}</UserMessage>
                  )}
                </MessageScrollerItem>
              ))}
              {chat.isSending && (
                <MessageScrollerItem messageId="thinking">
                  <AssistantMessage>
                    <span className="animate-pulse text-muted-foreground">Thinking…</span>
                  </AssistantMessage>
                </MessageScrollerItem>
              )}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>
      <ChatComposer
        onSend={chat.send}
        showSuggestions={showSuggestions}
        isSending={chat.isSending}
      />
      {isAdding && (
        <AddTransactionForm open onOpenChange={setIsAdding} onSaved={transactions.reload} />
      )}
    </div>
  )
}
