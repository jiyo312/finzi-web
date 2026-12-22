// Questions about the user's own data, shown until they send their first message
const SUGGESTIONS = [
  "Why am I spending more this month compared to last month?",
  "Which categories did I spend the most on last month?",
  "How much did I earn and spend this month, and how much did I save?",
]

type SuggestedQuestionsProps = {
  // Called with the question the user picked, to send it
  onSelect: (question: string) => void
}

// A row of suggested questions above the chat input
export function SuggestedQuestions({ onSelect }: SuggestedQuestionsProps) {
  return (
    <ul aria-label="Suggested questions" className="mb-3 flex flex-wrap gap-2">
      {SUGGESTIONS.map((question) => (
        <li key={question}>
          <button
            type="button"
            onClick={() => onSelect(question)}
            className="rounded-full border bg-white px-3 py-1.5 text-xs font-medium text-[#46536d] hover:bg-[#eaf2ff] hover:text-[#1765df]"
          >
            {question}
          </button>
        </li>
      ))}
    </ul>
  )
}
