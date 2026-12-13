import { AppLayout } from "@/components/layout/AppLayout"
import { ReceiptsPage } from "@/features/receipts/components/ReceiptsPage"
import { UploadPage } from "@/features/receipts/components/UploadPage"
import { TransactionsPage } from "@/features/transactions/components/TransactionsPage"
import { usePath } from "@/lib/navigation"

function App() {
  const path = usePath()

  return (
    <AppLayout path={path}>
      {path === "/upload" && <UploadPage />}
      {path === "/receipts" && <ReceiptsPage />}
      {/* Transactions is the home page, and also what unknown paths show */}
      {path !== "/upload" && path !== "/receipts" && <TransactionsPage />}
    </AppLayout>
  )
}

export default App
