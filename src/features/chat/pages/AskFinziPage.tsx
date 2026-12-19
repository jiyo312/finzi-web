import { ChatBox } from "@/features/chat/components/ChatBox"

// The home page: the chat fills the screen, and only the messages scroll. On tablets and
// phones the height leaves room for the top bar (58px, 70px from sm) and the 5rem the
// layout reserves for the bottom menu.
export function AskFinziPage() {
  return (
    <section
      aria-label="Ask Finzi"
      className="flex h-[calc(100svh-58px-5rem)] min-w-0 flex-col sm:h-[calc(100svh-70px-5rem)] lg:h-svh"
    >
      <header className="border-b bg-white px-4 py-4 sm:px-8">
        <h1 className="text-lg font-bold tracking-tight">Ask Finzi</h1>
        <p className="text-xs text-muted-foreground">Your AI finance assistant</p>
      </header>
      <ChatBox />
    </section>
  )
}
