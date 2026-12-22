import { API_URLS, API_V1_PATH, apiPathUrl } from "@/configuration/api-urls"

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
  // A file the answer links to, and the text to show for it
  link: string | null
  link_label: string | null
  created_at: string
}

// Finzi's answer to a message
export type ChatAnswer = {
  answer: string
  visual: Visual | null
  link: string | null
  link_label: string | null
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

// The only links the chat offers to download: a file of a conversation. The API already
// drops any other link, and this checks again before anything is fetched.
const FILE_LINK = new RegExp(`^${API_V1_PATH}/conversations/[0-9a-f-]{36}/file\\?filename=[^#]+$`)

export function isConversationFileLink(link: string): boolean {
  return FILE_LINK.test(link)
}

// Fetches a conversation file with the user's session and saves it to their device
export async function downloadConversationFile(link: string): Promise<void> {
  if (!isConversationFileLink(link)) throw new Error("This link isn't a file from this chat.")
  let response: Response
  try {
    response = await fetch(apiPathUrl(link))
  } catch {
    throw new Error("Can't reach the server. Please try again.")
  }
  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new Error(typeof error?.detail === "string" ? error.detail : "Couldn't download the file.")
  }
  const blob = await response.blob()
  const filename = new URL(link, window.location.origin).searchParams.get("filename") ?? "file.pdf"
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = filename
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}
