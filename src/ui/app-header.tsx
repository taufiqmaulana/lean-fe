import { useSuspenseQuery } from '@tanstack/react-query'
import { Link, useRouterState } from '@tanstack/react-router'
import { ChevronRightIcon } from 'lucide-react'
import { Fragment } from 'react'
import { app, menuTrail, toMenu } from '@/lib/app'
import { meQuery } from '@/lib/auth'
import { NavUser } from '@/ui/nav-user'
import { Separator } from '@/ui/separator'
import { SidebarTrigger } from '@/ui/sidebar'
import { ThemeToggle } from '@/ui/theme-toggle'

export function AppHeader() {
  return (
    <header className="bg-background/80 flex h-14 shrink-0 items-center gap-2 border-b px-4 backdrop-blur">
      <SidebarTrigger className="-ml-1" />
      <Separator
        orientation="vertical"
        className="mr-2 data-vertical:h-4 data-vertical:self-auto"
      />
      <Breadcrumbs />
      <div className="ml-auto flex items-center gap-1">
        <ThemeToggle />
        <Separator
          orientation="vertical"
          className="mx-1 data-vertical:h-6 data-vertical:self-auto"
        />
        <NavUser />
      </div>
    </header>
  )
}

/** Where the current page sits in the menu; only the last crumb shows on small screens. */
function Breadcrumbs() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const { data: me } = useSuspenseQuery(meQuery)
  const trail = menuTrail(pathname, toMenu(me.menu))
  const crumbs = trail.length ? trail : [{ title: app.title }]

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="text-muted-foreground flex items-center gap-1.5 text-sm">
        {crumbs.map((item, i) => {
          const last = i === crumbs.length - 1
          return (
            <Fragment key={'id' in item ? item.id : item.title}>
              <li className={last ? 'min-w-0' : 'hidden md:block'}>
                {last ? (
                  <span aria-current="page" className="text-foreground block truncate font-medium">
                    {item.title}
                  </span>
                ) : 'to' in item && item.to ? (
                  <Link to={item.to} className="hover:text-foreground transition-colors">
                    {item.title}
                  </Link>
                ) : (
                  item.title
                )}
              </li>
              {!last && (
                <li role="presentation" aria-hidden className="hidden md:block">
                  <ChevronRightIcon className="size-3.5" />
                </li>
              )}
            </Fragment>
          )
        })}
      </ol>
    </nav>
  )
}
