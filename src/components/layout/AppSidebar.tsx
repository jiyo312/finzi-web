import { ArrowLeftRight, ReceiptText, Sparkles } from "lucide-react"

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
  SidebarRail,
} from "@/components/ui/sidebar"
import { Link } from "@/lib/router"

type NavItem = {
  to: string
  label: string
  icon: typeof ReceiptText
}

// The menu: the two lists. Adding a receipt is the "Add receipt" button on each page.
const NAV_ITEMS: NavItem[] = [
  { to: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { to: "/receipts", label: "Receipts", icon: ReceiptText },
]

function isActive(path: string, to: string) {
  return path === to || path.startsWith(`${to}/`)
}

type AppSidebarProps = {
  // The current path, used to mark the active menu item
  path: string
}

// The app's side menu, built on the shadcn sidebar. It collapses to icons on desktop
// (Ctrl/Cmd + B or the rail) and becomes a drawer on mobile.
export function AppSidebar({ path }: AppSidebarProps) {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="p-4 pb-6">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip="Finzi"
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
                      tooltip={label}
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

      <SidebarFooter className="p-4 group-data-[collapsible=icon]:hidden">
        <div className="rounded-2xl bg-[#f0f5ff] p-[17px] text-center text-xs leading-normal text-[#284c89]">
          <strong className="mb-1.5 flex items-center justify-center gap-1.5 text-[13px]">
            <Sparkles className="size-3.5" aria-hidden />
            Smarter spending.
          </strong>
          A healthier you.
        </div>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
