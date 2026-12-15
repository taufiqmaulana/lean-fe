import { createFileRoute } from '@tanstack/react-router'
import { cn } from 'cn'
import { DownloadIcon, PlusIcon, TrendingDownIcon, TrendingUpIcon } from 'lucide-react'

import { Badge } from '@/ui/badge'
import { Button } from '@/ui/button'
import { Card, CardAction, CardDescription, CardFooter, CardHeader, CardTitle } from '@/ui/card'
import { Page } from '@/ui/page'

export const Route = createFileRoute('/_app/')({
  component: Dashboard,
})

const stats = [
  { label: 'Total users', value: '10,000', change: '+12.5%', note: 'vs. last month' },
  { label: 'Active today', value: '1,284', change: '+4.1%', note: 'vs. yesterday' },
  { label: 'New this month', value: '342', change: '+8.3%', note: 'vs. last month' },
  { label: 'Open tickets', value: '27', change: '-2.0%', note: 'vs. last week' },
]

function Dashboard() {
  return (
    <Page
      title="Dashboard"
      description="Overview of your workspace."
      toolbar={
        <>
          <Button variant="outline">
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
          <Button>
            <PlusIcon data-icon="inline-start" />
            New report
          </Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const up = !stat.change.startsWith('-')
          const Trend = up ? TrendingUpIcon : TrendingDownIcon
          return (
            <Card key={stat.label} className="shadow-xs">
              <CardHeader>
                <CardDescription>{stat.label}</CardDescription>
                <CardTitle className="text-3xl font-semibold tracking-tight tabular-nums">
                  {stat.value}
                </CardTitle>
                <CardAction>
                  <Badge
                    variant="outline"
                    className={cn(
                      'tabular-nums',
                      up
                        ? 'text-success bg-success/10 border-success/20'
                        : 'text-destructive bg-destructive/10 border-destructive/20',
                    )}
                  >
                    <Trend />
                    {stat.change}
                  </Badge>
                </CardAction>
              </CardHeader>
              <CardFooter className="text-muted-foreground py-2.5 text-xs">{stat.note}</CardFooter>
            </Card>
          )
        })}
      </div>
    </Page>
  )
}
