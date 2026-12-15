import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { meQuery } from '@/lib/auth'
import { AppHeader } from '@/ui/app-header'
import { AppSidebar } from '@/ui/app-sidebar'
import { SidebarInset, SidebarProvider } from '@/ui/sidebar'

// Layout for every signed-in page. The leading underscore keeps it out of the
// URL: `_app/users.tsx` is served at `/users`.
export const Route = createFileRoute('/_app')({
  beforeLoad: ({ context, location }) => {
    if (!context.auth.isAuthenticated()) {
      // Remember where the user was going so login can send them back, and
      // whether the server ended the session so login can say why
      throw redirect({
        to: '/login',
        search: { redirect: location.href, expired: context.auth.expired || undefined },
      })
    }
  },
  // The menu comes from the server; a rejected session redirects via the api client
  loader: ({ context }) => context.queryClient.ensureQueryData(meQuery),
  component: AppLayout,
})

function AppLayout() {
  return (
    // Fixed viewport height: sidebar and header stay put, only the content area scrolls
    <SidebarProvider
      className="h-svh"
      defaultOpen={!document.cookie.includes('sidebar_state=false')}
    >
      <AppSidebar />
      {/* overflow-clip, not overflow-hidden: a hidden element can still be scrolled
          programmatically (e.g. on focus), which would push the header off screen */}
      {/* Inset variant: content floats as a rounded panel on the sidebar background */}
      <SidebarInset className="ring-border min-h-0 overflow-clip md:ring-1">
        <AppHeader />
        {/* relative: makes this the containing block for absolutely positioned
            descendants (Base UI's hidden native inputs), so they scroll with the content */}
        <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto p-4 md:p-6">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
