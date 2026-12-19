import { Bubble, BubbleContent } from "@/shared/components/bubble"
import { Message, MessageContent } from "@/shared/components/message"

// A message from the user, on the right. The bubble uses the app's light blue instead of
// the theme's near-black primary.
export function UserMessage({ children }: { children: React.ReactNode }) {
  return (
    <Message align="end">
      <MessageContent>
        <Bubble variant="default">
          <BubbleContent className="bg-[#eaf2ff]! whitespace-pre-wrap text-[#1765df]!">
            {children}
          </BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  )
}
