import { Download, Loader2 } from "lucide-react"
import { useState } from "react"
import { downloadConversationFile, isConversationFileLink } from "@/features/chat/service/api"
import { Button } from "@/shared/components/button"

type FileDownloadProps = {
  // The path the API gave for the file
  link: string
  // The text on the button; falls back to "Download"
  label: string | null
}

// A button under Finzi's answer that downloads a file from the conversation. It fetches the
// file with the user's session, so only the owner can download it. A link that isn't a file
// of a conversation is not shown.
export function FileDownload({ link, label }: FileDownloadProps) {
  const [isDownloading, setIsDownloading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!isConversationFileLink(link)) return null

  async function download() {
    setIsDownloading(true)
    setError(null)
    try {
      await downloadConversationFile(link)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't download the file.")
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <span className="mt-3 flex flex-col items-start gap-1.5">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={download}
        disabled={isDownloading}
        className="max-w-full font-bold"
      >
        {isDownloading ? <Loader2 className="animate-spin" aria-hidden /> : <Download aria-hidden />}
        <span className="truncate">{label || "Download"}</span>
      </Button>
      {error && (
        <span role="alert" className="text-xs text-destructive">
          {error}
        </span>
      )}
    </span>
  )
}
