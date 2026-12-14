import { ChevronDown } from "lucide-react"
import { Suspense } from "react"
import { Outlet } from "react-router"

import { AppSidebar } from "@/components/layout/AppSidebar"
import { BottomNav } from "@/components/layout/BottomNav"
import { PageFallback } from "@/components/layout/PageFallback"
import { SidebarProvider } from "@/components/ui/sidebar"
import { useIsDesktop } from "@/lib/useMediaQuery"

// The top bar with the profile, the same on every screen size
function TopBar() {
  return (
    <header className="flex h-[58px] items-center justify-end border-b bg-white px-4 sm:h-[70px] sm:px-[34px]">
      <div className="flex items-center gap-2.5 font-bold">
        <span
          aria-hidden
          className="flex size-9 items-center justify-center rounded-full bg-[#e9edf6] text-sm"
        >
          JP
        </span>
        <span>Jiyo</span>
        <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
      </div>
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
        <main className={`${MAIN_CLASS} pb-28`}>{page}</main>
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
        <TopBar />
        <main className={MAIN_CLASS}>{page}</main>
      </div>
    </SidebarProvider>
  )
}
