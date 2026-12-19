import { Suspense } from "react"
import { Link, Outlet, useMatch } from "react-router"

import { AppSidebar } from "@/app/layout/AppSidebar"
import { BottomNav } from "@/app/layout/BottomNav"
import { PageFallback } from "@/app/layout/PageFallback"
import { SidebarProvider } from "@/shared/components/sidebar"
import { UserMenu } from "@/features/users/components/UserMenu"
import { useIsDesktop } from "@/shared/lib/useMediaQuery"

// The top bar on tablets and phones: the logo on the left and the profile on the right.
// Desktop has neither here, because the sidebar shows both.
function TopBar() {
  return (
    <header className="flex h-[58px] items-center justify-between border-b bg-white px-4 sm:h-[70px] sm:px-[34px]">
      <Link to="/ask" aria-label="Finzi home" className="flex items-center gap-2 rounded-lg">
        <img src="/logo-mark.svg" alt="" aria-hidden className="size-8 flex-none" />
        <span className="text-xl leading-none font-extrabold tracking-tight">Finzi</span>
      </Link>
      <UserMenu />
    </header>
  )
}

// The page content area, with the same padding on every screen size
const MAIN_CLASS =
  "mx-auto w-full max-w-[1180px] px-[13px] py-5 pb-[60px] sm:px-[18px] md:px-[38px] md:py-[34px]"

// The app shell from the finora mockup. On desktop (1024px and up) the menu is a fixed
// sidebar on the left. On tablets and phones it is a bar at the bottom of the screen.
// The top bar and the page headers are the same on every size.
export function AppLayout() {
  const isDesktop = useIsDesktop()
  // Ask Finzi fills the screen, so it has no page padding or width limit
  const isAskPage = useMatch("/ask") !== null
  // The current page. Lazy pages show the fallback while they load, with the menu in place.
  const page = (
    <Suspense fallback={<PageFallback />}>
      <Outlet />
    </Suspense>
  )

  if (!isDesktop) {
    return (
      <div className="min-h-screen bg-[#f7f9fd]">
        <TopBar />
        {/* Extra bottom padding, so the bottom menu doesn't cover the end of the page */}
        <main className={isAskPage ? "pb-20" : `${MAIN_CLASS} pb-28`}>{page}</main>
        <BottomNav />
      </div>
    )
  }

  return (
    // SidebarProvider supplies the sidebar's width (--sidebar-width) and its styles
    <SidebarProvider>
      <AppSidebar />
      {/* The sidebar is fixed, so leave a margin its width. min-w-0 lets the page shrink
          below its content, so long text wraps and doesn't widen it. */}
      <div className="ml-(--sidebar-width) min-h-svh min-w-0 flex-1 bg-[#f7f9fd]">
        {/* The profile is in the sidebar on desktop, so there is no top bar */}
        <main className={isAskPage ? undefined : MAIN_CLASS}>{page}</main>
      </div>
    </SidebarProvider>
  )
}
