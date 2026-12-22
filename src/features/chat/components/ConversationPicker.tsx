import { Popover } from "@base-ui/react/popover"
import { Check, ChevronDown, Plus, Sparkles, Trash2 } from "lucide-react"
import { useState } from "react"
import { Button } from "@/shared/components/button"
import { ConfirmDialog } from "@/shared/components/confirm-dialog"
import type { Conversation } from "@/features/chat/service/api"
import { cn } from "@/shared/lib/utils"

type ConversationPickerProps = {
  conversations: Conversation[]
  isLoading: boolean
  // The id of the open conversation, or null when none is open
  activeId: string | null
  onSelect: (id: string) => void
  onNewChat: () => void
  // Deletes a conversation; throws an Error with a message the dialog can show
  onDelete: (id: string) => Promise<void>
  // True while a message is sending or loading, so the user can't switch away mid-answer
  disabled: boolean
}

const titleOf = (conversation: Conversation) => conversation.title ?? "Untitled chat"

// The bar above the chat: a dropdown to switch between conversations or delete one, and the
// New Chat button
export function ConversationPicker({
  conversations,
  isLoading,
  activeId,
  onSelect,
  onNewChat,
  onDelete,
  disabled,
}: ConversationPickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  // The conversation the user asked to delete, while the confirmation is open
  const [deleting, setDeleting] = useState<Conversation | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const active = conversations.find((c) => c.id === activeId)
  const label = active
    ? titleOf(active)
    : isLoading
      ? "Loading chats…"
      : conversations.length === 0
        ? "No chats yet"
        : "Select a chat"

  async function confirmDelete() {
    if (!deleting) return
    setIsDeleting(true)
    setDeleteError(null)
    try {
      await onDelete(deleting.id)
      setDeleting(null)
    } catch (e) {
      setDeleteError(e instanceof Error ? e.message : "Couldn't delete the chat.")
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="flex items-center justify-between gap-3 border-b px-4 py-3 sm:px-6">
      <Popover.Root open={isOpen} onOpenChange={setIsOpen}>
        <Popover.Trigger
          disabled={disabled || isLoading || conversations.length === 0}
          aria-label="Choose a chat"
          className="flex h-9 min-w-0 items-center gap-2 rounded-lg bg-[#eaf2ff] px-3 text-sm font-medium text-[#1765df] outline-none hover:bg-[#dce9ff] focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Sparkles className="size-4 shrink-0" aria-hidden />
          <span className="truncate">{label}</span>
          <ChevronDown className="size-4 shrink-0" aria-hidden />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner side="bottom" align="start" sideOffset={6} className="z-50">
            <Popover.Popup className="max-h-80 w-72 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none">
              <ul aria-label="Chats">
                {conversations.map((conversation) => {
                  const isActive = conversation.id === activeId
                  return (
                    <li
                      key={conversation.id}
                      className={cn(
                        "group flex items-center gap-1 rounded-lg pr-1 hover:bg-accent",
                        isActive && "bg-[#eaf2ff] hover:bg-[#eaf2ff]"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setIsOpen(false)
                          onSelect(conversation.id)
                        }}
                        className={cn(
                          "flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-2 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                          isActive && "font-medium text-[#1765df]"
                        )}
                      >
                        <Check
                          className={cn("size-4 shrink-0", !isActive && "invisible")}
                          aria-hidden
                        />
                        <span className="truncate">{titleOf(conversation)}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsOpen(false)
                          setDeleteError(null)
                          setDeleting(conversation)
                        }}
                        aria-label={`Delete ${titleOf(conversation)}`}
                        className="rounded-md p-1.5 text-muted-foreground outline-none hover:bg-red-50 hover:text-red-600 focus-visible:ring-2 focus-visible:ring-ring/50"
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </button>
                    </li>
                  )
                })}
              </ul>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
      <Button
        type="button"
        variant="outline"
        onClick={onNewChat}
        disabled={disabled}
        className="h-9 shrink-0 font-bold"
      >
        <Plus aria-hidden />
        New Chat
      </Button>
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete this chat?"
        description="The chat and all its messages are deleted. This can't be undone."
        confirmLabel="Delete chat"
        onConfirm={confirmDelete}
        isPending={isDeleting}
        error={deleteError}
      >
        {deleting && <p className="truncate text-sm font-semibold">{titleOf(deleting)}</p>}
      </ConfirmDialog>
    </div>
  )
}
