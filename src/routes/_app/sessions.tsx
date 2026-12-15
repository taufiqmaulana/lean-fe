import { useQueryClient } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { LogOutIcon } from 'lucide-react'
import { formatDate, type Session } from '@/lib/admin'
import { api, fetchPage } from '@/lib/api'
import { Button } from '@/ui/button'
import { ConfirmDelete } from '@/ui/confirm-delete'
import { createColumns, DataTable } from '@/ui/data-table'
import { Page } from '@/ui/page'

export const Route = createFileRoute('/_app/sessions')({
  component: Sessions,
})

const col = createColumns<Session>()

const columns = col.columns([
  col.accessor('username', {
    header: 'User',
    size: 220,
    enableSorting: false,
    cell: ({ row }) => `${row.original.name} (${row.original.username})`,
    meta: { filter: { type: 'text', placeholder: 'Search…' } },
  }),
  col.accessor('ipAddress', {
    header: 'IP address',
    size: 150,
    meta: { filter: { type: 'text', placeholder: 'Search…' } },
  }),
  col.accessor('userAgent', {
    header: 'Browser',
    size: 300,
    enableSorting: false,
  }),
  col.accessor('createdDate', {
    header: 'Signed in',
    size: 180,
    cell: ({ getValue }) => formatDate(getValue()),
  }),
  col.accessor('expiresDate', {
    header: 'Expires',
    size: 180,
    cell: ({ getValue }) => formatDate(getValue()),
  }),
  col.display({
    id: 'actions',
    size: 64,
    enableResizing: false,
    cell: ({ row }) => <SignOut session={row.original} />,
  }),
])

function Sessions() {
  return (
    <Page
      title="Sessions"
      description="Who is signed in right now. Signing a session out takes effect on its next request."
      fluid
    >
      <DataTable
        columns={columns}
        queryKey={['sessions']}
        fetchPage={fetchPage<Session>('/sessions')}
        getRowId={(session) => session.id}
      />
    </Page>
  )
}

function SignOut({ session }: { session: Session }) {
  const queryClient = useQueryClient()
  return (
    <div className="flex justify-end">
      <ConfirmDelete
        title="Sign this session out?"
        description={`${session.name} will have to sign in again on that browser.`}
        confirmLabel="Sign out"
        onConfirm={async () => {
          await api.delete(`/sessions/${session.id}`)
          await queryClient.invalidateQueries({ queryKey: ['sessions'] })
        }}
        trigger={
          <Button variant="ghost" size="icon-sm" aria-label={`Sign out ${session.username}`}>
            <LogOutIcon />
          </Button>
        }
      />
    </div>
  )
}
