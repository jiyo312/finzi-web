import { PageHeader } from "@/app/layout/PageHeader"
import { ChatBox } from "@/features/chat/components/ChatBox"
import { Card } from "@/shared/components/card"

// The home page: the chat fills the screen, and only the messages scroll. On tablets and
// phones the height leaves room for the top bar (58px, 70px from sm) and the 5rem the
// layout reserves for the bottom menu.
export function AskFinziPage() {
  return (
    <section
      aria-label="Ask Finzi"
      className="flex h-[calc(100svh-58px-5rem)] min-w-0 flex-col px-[13px] py-5 sm:h-[calc(100svh-70px-5rem)] sm:px-[18px] md:px-[38px] md:py-[34px] lg:h-svh"
    >
      {/* The header and the chat share one centered column, 768px at most, so lines of
          chat stay readable on wide screens. The page padding matches the other pages. */}
      <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col">
        <PageHeader
          eyebrow="Your assistant"
          title="Ask Finzi"
          description="Answers from your receipts and transactions."
        />
        {/* min-h-0 lets the messages scroll inside the card */}
        <Card className="min-h-0 flex-1 gap-0 py-0">
          <ChatBox />
        </Card>
      </div>
    </section>
  )
}
