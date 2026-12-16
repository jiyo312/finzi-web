import { lazy, Suspense } from "react"
import { Navigate, Route, Routes } from "react-router"

import { RequireAuth } from "@/features/authentication/components/RequireAuth"
import { ToastProvider } from "@/components/ui/toast-provider"
import { AppLayout } from "@/components/layout/AppLayout"
import { UploadPage } from "@/features/receipts/components/UploadPage"

// The two list pages are loaded when first visited, not with the rest of the app. They
// use named exports, so each import is mapped to the default export lazy() expects.
const DashboardPage = lazy(() =>
  import("@/features/dashboard/components/DashboardPage").then((module) => ({
    default: module.DashboardPage,
  }))
)
const CategoriesPage = lazy(() =>
  import("@/features/categories/components/CategoriesPage").then((module) => ({
    default: module.CategoriesPage,
  }))
)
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


const LoginPage = lazy(() =>
  import("@/features/authentication/components/LoginPage").then((module) => ({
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
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/transactions" element={<TransactionsPage />} />
            <Route path="/receipts" element={<ReceiptsPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/upload" element={<UploadPage />} />
            {/* The dashboard is the home page, and also what unknown paths show */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Route>
      </Routes>
    </ToastProvider>
  )
}

export default App
