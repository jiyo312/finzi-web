// Questions about the user's own data, shown until they send their first message
const SUGGESTIONS = [
  "How much did I spend on groceries this month?",
  "What was my biggest purchase last month?",
  "Where does most of my money go?",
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
