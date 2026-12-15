import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'
import { ChevronRightIcon } from 'lucide-react'
import { type MenuItem, toMenu } from '@/lib/app'
import { meQuery } from '@/lib/auth'
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from '@/ui/card'
import { Page } from '@/ui/page'

export const Route = createFileRoute('/_app/')({
  component: Dashboard,
})

/** Every page the user can open, wherever it sits in the menu. */
function pages(items: MenuItem[]): MenuItem[] {
  return items.flatMap((item) => (item.items ? pages(item.items) : item.to !== '/' ? [item] : []))
}

function Dashboard() {
  const { data: me } = useSuspenseQuery(meQuery)

  return (
    <Page title={`Welcome, ${me.name}`} description="Pick up where you left off.">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {pages(toMenu(me.menu)).map((page) => (
          <Card key={page.id} className="hover:bg-muted/50 relative shadow-xs transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {page.icon && <page.icon className="text-muted-foreground size-4" />}
                {/* The stretched link makes the whole card clickable */}
                <Link to={page.to} className="after:absolute after:inset-0">
                  {page.title}
                </Link>
              </CardTitle>
              <CardDescription>{page.to}</CardDescription>
              <CardAction>
                <ChevronRightIcon className="text-muted-foreground size-4" />
              </CardAction>
            </CardHeader>
          </Card>
        ))}
      </div>
    </Page>
  )
}
