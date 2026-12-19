import { Plus } from "lucide-react"
import { Link } from "react-router"
import { AssistantMessage } from "@/features/chat/components/AssistantMessage"
import type { Transaction } from "@/features/receipts/service/api"
import { Button, buttonVariants } from "@/shared/components/button"
import { cn } from "@/shared/lib/utils"

const LINK_CLASS = "font-semibold text-[#1765df] hover:underline"

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? "" : "s"}`
}

type GreetingProps = {
  // The latest page of transactions, up to countLimit of them
  transactions: Transaction[]
  // The page size the transactions were loaded with. A full page may mean there are more.
  countLimit: number
  isLoading: boolean
  error: string | null
  onAddTransaction: () => void
}

// Finzi's first message. It says which data Finzi answers from: the transactions made from
// receipts and the ones added by hand, with a count of each. With no data yet, it asks the
// user to add some.
export function Greeting({
  transactions,
  countLimit,
  isLoading,
  error,
  onAddTransaction,
}: GreetingProps) {
  // Without the counts, still say where the answers come from
  if (isLoading || error) {
    return (
      <AssistantMessage>
        Hi, I'm Finzi. I answer from the receipts you upload and the transactions you add.
      </AssistantMessage>
    )
  }

  if (transactions.length === 0) {
    return (
      <AssistantMessage>
        <span className="block">
          Hi, I'm Finzi. I answer from the receipts you upload and the transactions you add, and
          you haven't added any yet. Add one to start asking about your money.
        </span>
        <span className="mt-3 flex flex-wrap gap-2">
          <Link
            to="/upload"
            className={cn(
              buttonVariants({ size: "sm" }),
              "bg-blue-600 font-bold text-white hover:bg-blue-700"
            )}
          >
            <Plus aria-hidden />
            Upload receipt
          </Link>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onAddTransaction}
            className="font-bold"
          >
            <Plus aria-hidden />
            Add transaction
          </Button>
        </span>
      </AssistantMessage>
    )
  }

  // A full page may mean there are more than were counted
  const isCapped = transactions.length >= countLimit
  const fromReceipts = transactions.filter((t) => t.receipt_id !== null).length
  const byHand = transactions.length - fromReceipts
  const suffix = isCapped ? "+" : ""

  return (
    <AssistantMessage>
      Hi, I'm Finzi. I answer from your{" "}
      <Link to="/transactions" className={LINK_CLASS}>
        {plural(transactions.length, "transaction")}
        {suffix}
      </Link>
      : {fromReceipts} from{" "}
      <Link to="/receipts" className={LINK_CLASS}>
        uploaded receipts
      </Link>{" "}
      and {byHand} added by hand{isCapped ? `, counting the latest ${countLimit}` : ""}. Ask me anything
      about your money.
    </AssistantMessage>
  )
}
