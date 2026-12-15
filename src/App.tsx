import { lazy, Suspense } from "react"
import { Navigate, Route, Routes } from "react-router"

import { AppLayout } from "@/components/layout/AppLayout"
import { UploadPage } from "@/features/receipts/components/UploadPage"

// The two list pages are loaded when first visited, not with the rest of the app. They
// use named exports, so each import is mapped to the default export lazy() expects.
const TransactionsPage = lazy(() =>
  import("@/features/transactions/components/TransactionsPage").then((module) => ({
    default: module.TransactionsPage,
  }))
)
const ReceiptsPage = lazy(() =>
  import("@/features/receipts/components/ReceiptsPage").then((module) => ({
    default: module.ReceiptsPage,
  }))
)

const SettingsPage = lazy(() =>
  import("@/features/settings/components/SettingsPage").then((module) => ({
    default: module.SettingsPage,
  }))
)

const LoginPage = lazy(() =>
  import("@/features/authentication/components/LoginPage").then((module) => ({
    default: module.LoginPage,
  }))
)

function App() {
  return (
    <Routes>
      {/* The sign-in page has no menu or top bar, so it is outside AppLayout. It needs its
          own Suspense, because AppLayout's does not wrap it. */}
      <Route
        path="/login"
        element={
          <Suspense fallback={null}>
            <LoginPage />
          </Suspense>
        }
      />

      {/* AppLayout draws the menu and top bar around whichever page matches */}
      <Route element={<AppLayout />}>
        <Route path="/transactions" element={<TransactionsPage />} />
        <Route path="/receipts" element={<ReceiptsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/upload" element={<UploadPage />} />
        {/* Transactions is the home page, and also what unknown paths show */}
        <Route path="*" element={<Navigate to="/transactions" replace />} />
      </Route>
    </Routes>
  )
}

export default App
