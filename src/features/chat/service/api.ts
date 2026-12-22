import { API_URLS } from "@/configuration/api-urls"

// One chat thread. The title is null only if the API has none saved.
export type Conversation = {
  id: string
  title: string | null
}

// A table or chart that goes with an answer
export type Visual =
  | { type: "table"; title: string; columns: string[]; rows: string[][] }
  | {
      type: "pie_chart"
      title: string
      currency: string
      slices: { label: string; value: number }[]
    }
  | { type: "bar_chart"; title: string; currency: string; labels: string[]; values: number[] }

// A message as the API returns it: what the user asked ("human") or what Finzi answered ("ai")
export type ApiMessage = {
  id: string
  role: "human" | "ai"
  content: string
  visual: Visual | null
  created_at: string
}

// Finzi's answer to a message
export type ChatAnswer = {
  answer: string
  visual: Visual | null
}

const JSON_HEADERS = { "Content-Type": "application/json" }

// Sends a request and turns a failure into an Error with the API's message, if it sent one
async function request<T>(url: string, init: RequestInit, fallback: string): Promise<T> {
  let response: Response
  try {
    response = await fetch(url, init)
  } catch {
    throw new Error("Can't reach the server. Please try again.")
  }
  if (!response.ok) {
    const error = await response.json().catch(() => null)
    // FastAPI validation errors (422) send a list in `detail`, not a string
    throw new Error(typeof error?.detail === "string" ? error.detail : fallback)
  }
  // DELETE answers 204 with no body
  return (response.status === 204 ? undefined : await response.json()) as T
}

// The user's conversations
export function listConversations(): Promise<Conversation[]> {
  return request(API_URLS.conversations.list, {}, "Couldn't load your chats.")
}

export function createConversation(title: string): Promise<Conversation> {
  return request(
    API_URLS.conversations.list,
    { method: "POST", headers: JSON_HEADERS, body: JSON.stringify({ title }) },
    "Couldn't start a new chat. Please try again."
  )
}

// What was said in a conversation, oldest first
export function listMessages(conversationId: string): Promise<ApiMessage[]> {
  return request(
    API_URLS.conversations.messages(conversationId),
    {},
    "Couldn't load this chat."
  )
}

// Sends the user's message and waits for Finzi's answer, which can take several seconds
export function sendMessage(conversationId: string, content: string): Promise<ChatAnswer> {
  return request(
    API_URLS.conversations.messages(conversationId),
    { method: "POST", headers: JSON_HEADERS, body: JSON.stringify({ content }) },
    "Finzi couldn't answer. Please try again."
  )
}

// Changes the title of a conversation
export function renameConversation(id: string, title: string): Promise<Conversation> {
  return request(
    API_URLS.conversations.item(id),
    { method: "PATCH", headers: JSON_HEADERS, body: JSON.stringify({ title }) },
    "Couldn't rename the chat."
  )
}

// Deletes a conversation together with its messages
export function deleteConversation(id: string): Promise<void> {
  return request(
    API_URLS.conversations.item(id),
    { method: "DELETE" },
    "Couldn't delete the chat. Please try again."
  )
}
