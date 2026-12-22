import { useCallback, useEffect, useState } from "react"
import {
  createConversation,
  deleteConversation,
  listConversations,
  listMessages,
  renameConversation,
  sendMessage,
  type ApiMessage,
  type Conversation,
  type Visual,
} from "@/features/chat/service/api"

export type ChatMessage = {
  id: string
  role: "user" | "assistant"
  text: string
  visual: Visual | null
  // A file the answer links to, and the text to show for it
  link: string | null
  linkLabel: string | null
  // A failed answer, shown in place of Finzi's reply
  isError?: boolean
}

// The longest title taken from a first message
const TITLE_LENGTH = 60

function toChatMessage(message: ApiMessage): ChatMessage {
  return {
    id: message.id,
    role: message.role === "human" ? "user" : "assistant",
    text: message.content,
    visual: message.visual,
    link: message.link,
    linkLabel: message.link_label,
  }
}

function errorText(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong."
}

// The name of a chat started with the New Chat button, until the first question renames it:
// the time it was started, for example "Jan 5, 3:42:07 PM"
function newChatTitle() {
  return new Date().toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  })
}

// The title of a chat, taken from its first question
function titleFrom(question: string) {
  return question.replace(/\s+/g, " ").trim().slice(0, TITLE_LENGTH)
}

// The state of the chat page: the user's conversations, the open one and its messages.
// A message sent with no conversation open starts one, named after the message.
export function useChat() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [isLoadingConversations, setIsLoadingConversations] = useState(true)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoadingMessages, setIsLoadingMessages] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  // The last failure of a load or of starting a chat. A failed answer shows in the chat.
  const [error, setError] = useState<string | null>(null)
  // Bumped to load the conversations again
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    listConversations()
      .then((items) => {
        if (cancelled) return
        setConversations(items)
        setError(null)
      })
      .catch((e) => {
        if (!cancelled) setError(errorText(e))
      })
      .finally(() => {
        if (!cancelled) setIsLoadingConversations(false)
      })
    return () => {
      cancelled = true
    }
  }, [attempt])

  const reloadConversations = useCallback(() => {
    setIsLoadingConversations(true)
    setAttempt((n) => n + 1)
  }, [])

  // Adds a conversation to the top of the list and opens it, empty
  function open(conversation: Conversation) {
    setConversations((list) => [conversation, ...list])
    setActiveId(conversation.id)
    setMessages([])
  }

  // Loads the messages of a conversation the user picked
  async function select(id: string) {
    if (id === activeId) return
    setActiveId(id)
    setMessages([])
    setError(null)
    setIsLoadingMessages(true)
    try {
      setMessages((await listMessages(id)).map(toChatMessage))
    } catch (e) {
      setError(errorText(e))
    } finally {
      setIsLoadingMessages(false)
    }
  }

  async function newChat() {
    setIsCreating(true)
    setError(null)
    try {
      open(await createConversation(newChatTitle()))
    } catch (e) {
      setError(errorText(e))
    } finally {
      setIsCreating(false)
    }
  }

  // Deletes a conversation. If it was open, the chat goes back to empty. Throws the API's
  // message on failure, so the confirmation dialog can show it.
  async function remove(id: string) {
    await deleteConversation(id)
    setConversations((list) => list.filter((c) => c.id !== id))
    if (id === activeId) {
      setActiveId(null)
      setMessages([])
    }
  }

  // Shows the user's message, then Finzi's answer, or an error in its place
  async function send(text: string) {
    setError(null)
    setIsSending(true)
    try {
      let id = activeId
      if (id === null) {
        // No chat is open: start one, named after this first question
        const conversation = await createConversation(titleFrom(text))
        open(conversation)
        id = conversation.id
      } else if (messages.length === 0) {
        // The first question of a chat made with New Chat: rename it after the question. The
        // answer doesn't wait for this, and a failed rename leaves the time as the title.
        const chatId = id
        renameConversation(chatId, titleFrom(text))
          .then((renamed) =>
            setConversations((list) => list.map((c) => (c.id === chatId ? renamed : c)))
          )
          .catch(() => {})
      }
      setMessages((m) => [
        ...m,
        { id: crypto.randomUUID(), role: "user", text, visual: null, link: null, linkLabel: null },
      ])
      try {
        const answer = await sendMessage(id, text)
        setMessages((m) => [
          ...m,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            text: answer.answer,
            visual: answer.visual,
            link: answer.link,
            linkLabel: answer.link_label,
          },
        ])
      } catch (e) {
        setMessages((m) => [
          ...m,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            text: errorText(e),
            visual: null,
            link: null,
            linkLabel: null,
            isError: true,
          },
        ])
      }
    } catch (e) {
      // The conversation could not be started, so nothing was sent
      setError(errorText(e))
    } finally {
      setIsSending(false)
    }
  }

  return {
    conversations,
    isLoadingConversations,
    activeId,
    messages,
    isLoadingMessages,
    isSending,
    isCreating,
    error,
    reloadConversations,
    select,
    newChat,
    remove,
    send,
  }
}
