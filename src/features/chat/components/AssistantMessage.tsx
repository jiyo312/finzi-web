import { Sparkles } from "lucide-react"
import { Bubble, BubbleContent } from "@/shared/components/bubble"
import { Message, MessageAvatar, MessageContent } from "@/shared/components/message"

// An assistant message with Finzi's avatar on the left
export function AssistantMessage({ children }: { children: React.ReactNode }) {
  return (
    <Message align="start">
      <MessageAvatar className="size-8 self-start rounded-lg bg-blue-600 text-white">
        <Sparkles className="size-4" aria-hidden />
      </MessageAvatar>
      <MessageContent>
        <Bubble variant="ghost">
          <BubbleContent className="whitespace-pre-wrap">{children}</BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  )
}
