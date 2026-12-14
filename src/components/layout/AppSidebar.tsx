import { Sparkles } from "lucide-react"

import { isActive, NAV_ITEMS } from "@/components/layout/nav"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Link } from "@/lib/router"

type AppSidebarProps = {
  // The current path, used to mark the active menu item
  path: string
}

// The app's side menu, built on the shadcn sidebar. It is always open at full width. It is
// only used on desktop; tablets and phones use the bottom menu instead.
export function AppSidebar({ path }: AppSidebarProps) {
  return (
    // collapsible="none" is a plain column with no collapse mode, so it needs its own
    // fixed position and a border; the page content gets its left margin from the wrapper
    <Sidebar
      collapsible="none"
      className="fixed inset-y-0 left-0 z-10 h-svh border-r"
    >
      <SidebarHeader className="p-4 pb-6">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={<Link to="/transactions" />}
              className="h-auto gap-2.5 p-1 hover:bg-transparent"
            >
              <span
                aria-hidden
                className="flex size-9 flex-none items-center justify-center rounded-xl bg-gradient-to-br from-[#27bd91] to-[#087bba] text-[19px] font-black text-white"
              >
                F
              </span>
              <span className="grid text-[22px] leading-none font-extrabold tracking-tight">
                Finzi
                <small className="mt-1 text-[10px] font-medium tracking-normal text-muted-foreground">
                  Your AI Finance Assistant
                </small>
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
                const active = isActive(path, to)
                return (
                  <SidebarMenuItem key={to}>
                    <SidebarMenuButton
                      isActive={active}
                      render={<Link to={to} aria-current={active ? "page" : undefined} />}
                      className="h-11 gap-3 rounded-xl px-3.5 font-semibold text-[#46536d] hover:bg-[#eaf2ff] hover:text-[#1765df] data-active:bg-[#eaf2ff] data-active:text-[#1765df] [&_svg]:size-5"
                    >
                      <Icon aria-hidden />
                      <span>{label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <div className="rounded-2xl bg-[#f0f5ff] p-[17px] text-center text-xs leading-normal text-[#284c89]">
          <strong className="mb-1.5 flex items-center justify-center gap-1.5 text-[13px]">
            <Sparkles className="size-3.5" aria-hidden />
            Smarter spending.
          </strong>
          A healthier you.
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
