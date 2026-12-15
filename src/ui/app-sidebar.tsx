import { useSuspenseQuery } from '@tanstack/react-query'
import { Link, useRouterState } from '@tanstack/react-router'
import { useEffect } from 'react'
import { app, toMenu } from '@/lib/app'
import { meQuery } from '@/lib/auth'
import { NavMenu } from '@/ui/nav-menu'
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/ui/sidebar'

export function AppSidebar() {
  const { setOpenMobile } = useSidebar()
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const { data: me } = useSuspenseQuery(meQuery)

  // Close the mobile sheet after navigating
  // biome-ignore lint/correctness/useExhaustiveDependencies: run on pathname change only
  useEffect(() => setOpenMobile(false), [pathname])

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip={app.title}
              className="hover:bg-transparent active:bg-transparent"
              render={<Link to="/" />}
            >
              <div className="from-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg bg-linear-to-br to-violet-500 shadow-sm">
                <app.icon />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">{app.title}</span>
                <span className="text-muted-foreground truncate text-xs">{app.description}</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMenu label="Menu" items={toMenu(me.menu)} />
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
