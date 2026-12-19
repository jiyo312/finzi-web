import { lazy, Suspense } from "react"
import { Navigate, Route, Routes } from "react-router"

import { RequireAuth } from "@/core/authentication/components/RequireAuth"
import { ToastProvider } from "@/shared/components/toast-provider"
import { AppLayout } from "@/app/layout/AppLayout"
import { UploadPage } from "@/features/receipts/pages/UploadPage"

// The two list pages are loaded when first visited, not with the rest of the app. They
// use named exports, so each import is mapped to the default export lazy() expects.
const AskFinziPage = lazy(() =>
  import("@/features/chat/pages/AskFinziPage").then((module) => ({
    default: module.AskFinziPage,
  }))
)
const CategoriesPage = lazy(() =>
  import("@/features/categories/pages/CategoriesPage").then((module) => ({
    default: module.CategoriesPage,
  }))
)
const TransactionsPage = lazy(() =>
  import("@/features/transactions/pages/TransactionsPage").then((module) => ({
    default: module.TransactionsPage,
  }))
)
const ReceiptsPage = lazy(() =>
  import("@/features/receipts/pages/ReceiptsPage").then((module) => ({
    default: module.ReceiptsPage,
  }))
)


const AccountPage = lazy(() =>
  import("@/features/users/pages/AccountPage").then((module) => ({
    default: module.AccountPage,
  }))
)
const LoginPage = lazy(() =>
  import("@/core/authentication/pages/LoginPage").then((module) => ({
    default: module.LoginPage,
  }))
)

function App() {
  return (
    <ToastProvider>
      <Routes>
        {/* The sign-in page has no menu or top bar, so it is outside AppLayout. It needs its
            own Suspense, because AppLayout's does not wrap it. */}
        <Route
          path="/"
          element={
            <Suspense fallback={null}>
              <LoginPage />
            </Suspense>
          }
        />

        {/* RequireAuth sends anyone who is not signed in to the login page at / */}
        <Route element={<RequireAuth />}>
          {/* AppLayout draws the menu and top bar around whichever page matches */}
          <Route element={<AppLayout />}>
            <Route path="/ask" element={<AskFinziPage />} />
            {/* The API sends users here after sign-in, so it forwards to the new home */}
            <Route path="/dashboard" element={<Navigate to="/ask" replace />} />
            <Route path="/transactions" element={<TransactionsPage />} />
            <Route path="/receipts" element={<ReceiptsPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/upload" element={<UploadPage />} />
            <Route path="/account" element={<AccountPage />} />
            {/* Ask Finzi is the home page, and also what unknown paths show */}
            <Route path="*" element={<Navigate to="/ask" replace />} />
          </Route>
        </Route>
      </Routes>
    </ToastProvider>
  )
}

export default App
