import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { meQuery } from '@/lib/auth'
import { Card, CardDescription, CardHeader, CardTitle } from '@/ui/card'
import { UserAvatar } from '@/ui/nav-user'
import { Page } from '@/ui/page'

export const Route = createFileRoute('/_app/profile')({
  component: Profile,
})

function Profile() {
  const { data: me } = useSuspenseQuery(meQuery)

  return (
    <Page title="Profile" description="Your account information.">
      <Card className="max-w-xl">
        <CardHeader className="flex items-center gap-4">
          <UserAvatar user={me} className="size-14" />
          <div className="flex flex-col gap-1">
            <CardTitle>{me.name}</CardTitle>
            <CardDescription>@{me.username}</CardDescription>
            {me.email && <CardDescription>{me.email}</CardDescription>}
            {me.position && <CardDescription>{me.position}</CardDescription>}
          </div>
        </CardHeader>
      </Card>
    </Page>
  )
}
