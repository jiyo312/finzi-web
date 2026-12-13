import { ChevronDown } from "lucide-react"

import { AppSidebar } from "@/components/layout/AppSidebar"
import { Separator } from "@/components/ui/separator"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"

type AppLayoutProps = {
  // The current path, used to mark the active menu item
  path: string
  children: React.ReactNode
}

// The app shell from the finora mockup: the shadcn sidebar on the left, a top bar
// with the profile, and the page content
export function AppLayout({ path, children }: AppLayoutProps) {
  // "/" shows the transactions page, so mark its menu item active
  const activePath = path === "/" ? "/transactions" : path

  return (
    // The sidebar's menu buttons show tooltips when it is collapsed to icons
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar path={activePath} />
        <SidebarInset className="bg-[#f7f9fd]">
          <header className="flex h-[58px] items-center gap-2 border-b bg-white px-4 sm:h-[70px] sm:px-[34px]">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 data-vertical:h-5" />
            <div className="ml-auto flex items-center gap-2.5 font-bold">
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
          <main className="mx-auto w-full max-w-[1180px] px-[13px] py-5 pb-[60px] sm:px-[18px] md:px-[38px] md:py-[34px]">
            {children}
          </main>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
