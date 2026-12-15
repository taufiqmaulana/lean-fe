import { useForm } from '@tanstack/react-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { PencilIcon, PlusIcon, Trash2Icon } from 'lucide-react'
import { type ReactElement, useState } from 'react'
import { z } from 'zod'
import { type Group, pathLabels, type Ref, type Role, type User } from '@/lib/admin'
import { api, fetchAll, fetchPage } from '@/lib/api'
import { Badge } from '@/ui/badge'
import { Button } from '@/ui/button'
import { ConfirmDelete } from '@/ui/confirm-delete'
import { createColumns, DataTable } from '@/ui/data-table'
import { FieldGroup } from '@/ui/field'
import { FieldPick, FieldText, type PickOption, SubmitButton } from '@/ui/form'
import { Modal, ModalClose } from '@/ui/modal'
import { Page } from '@/ui/page'
import { SaveError } from '@/ui/save-error'

export const Route = createFileRoute('/_app/users')({
  component: Users,
})

const statuses: PickOption[] = [
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Inactive', value: 'INACTIVE' },
]

function Refs({ items }: { items: Ref[] }) {
  return (
    <div className="flex gap-1 overflow-hidden">
      {items.map((item) => (
        <Badge key={item.id} variant="secondary">
          {item.name}
        </Badge>
      ))}
    </div>
  )
}

const col = createColumns<User>()

// Module scope keeps column definitions stable between renders
const columns = col.columns([
  col.accessor('username', {
    header: 'Username',
    size: 160,
    meta: { filter: { type: 'text', placeholder: 'Search…' } },
  }),
  col.accessor('name', {
    header: 'Name',
    size: 200,
    meta: { filter: { type: 'text', placeholder: 'Search…' } },
  }),
  col.accessor('email', {
    header: 'Email',
    size: 240,
    meta: { filter: { type: 'text', placeholder: 'Search…' } },
  }),
  col.accessor('position', {
    header: 'Position',
    size: 160,
    meta: { filter: { type: 'text', placeholder: 'Search…' } },
  }),
  col.accessor('roles', {
    header: 'Roles',
    size: 200,
    enableSorting: false,
    cell: ({ getValue }) => <Refs items={getValue()} />,
  }),
  col.accessor('groups', {
    header: 'Groups',
    size: 200,
    enableSorting: false,
    cell: ({ getValue }) => <Refs items={getValue()} />,
  }),
  col.accessor('status', {
    header: 'Status',
    size: 120,
    cell: ({ getValue }) => (
      <Badge variant={getValue() === 'ACTIVE' ? 'default' : 'outline'}>
        {getValue() === 'ACTIVE' ? 'Active' : 'Inactive'}
      </Badge>
    ),
    meta: { filter: { type: 'select', options: statuses } },
  }),
  col.display({
    id: 'actions',
    size: 96,
    enableResizing: false,
    cell: ({ row }) => <UserActions user={row.original} />,
  }),
])

function Users() {
  return (
    <Page
      title="Users"
      description="People who can sign in, with their roles and groups."
      fluid
      toolbar={
        <UserDialog
          trigger={
            <Button>
              <PlusIcon data-icon="inline-start" />
              Add user
            </Button>
          }
        />
      }
    >
      <DataTable
        columns={columns}
        queryKey={['users']}
        fetchPage={fetchPage<User>('/users')}
        getRowId={(user) => user.id}
      />
    </Page>
  )
}

function UserActions({ user }: { user: User }) {
  const queryClient = useQueryClient()
  return (
    <div className="flex justify-end gap-1">
      <UserDialog
        user={user}
        trigger={
          <Button variant="ghost" size="icon-sm" aria-label={`Edit ${user.username}`}>
            <PencilIcon />
          </Button>
        }
      />
      <ConfirmDelete
        title="Delete user?"
        description={`${user.name} (${user.username}) will be signed out and removed.`}
        onConfirm={async () => {
          await api.delete(`/users/${user.id}`)
          await queryClient.invalidateQueries({ queryKey: ['users'] })
        }}
        trigger={
          <Button variant="ghost" size="icon-sm" aria-label={`Delete ${user.username}`}>
            <Trash2Icon />
          </Button>
        }
      />
    </div>
  )
}

/** A new user must get a password; for an existing one, blank keeps the current password. */
const userSchema = (isNew: boolean) =>
  z.object({
    username: z
      .string()
      .trim()
      .regex(/^[A-Za-z0-9._-]{3,50}$/, 'Use 3-50 letters, digits, dots, dashes or underscores.'),
    name: z.string().trim().min(1, 'Name is required.'),
    email: z.union([z.literal(''), z.email('Enter a valid email address.')]),
    position: z.string(),
    status: z.string().nullable(),
    password: isNew
      ? z.string().min(8, 'Use at least 8 characters.')
      : z.union([z.literal(''), z.string().min(8, 'Use at least 8 characters.')]),
    roleIds: z.array(z.string()),
    groupIds: z.array(z.string()),
  })

function UserDialog({ user, trigger }: { user?: User; trigger: ReactElement }) {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const schema = userSchema(!user)

  const roles = useQuery({
    queryKey: ['roles', 'all'],
    queryFn: ({ signal }) => fetchAll<Role>('/roles', signal),
    enabled: open,
  })
  const groups = useQuery({
    queryKey: ['groups', 'all'],
    queryFn: ({ signal }) => fetchAll<Group>('/groups', signal),
    enabled: open,
  })

  const save = useMutation({
    mutationFn: (value: z.input<typeof schema>) =>
      api.post('/users', {
        ...value,
        id: user?.id,
        email: value.email || null,
        position: value.position || null,
        password: value.password || null,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['users'] })
      setOpen(false)
    },
  })

  const form = useForm({
    defaultValues: {
      username: user?.username ?? '',
      name: user?.name ?? '',
      email: user?.email ?? '',
      position: user?.position ?? '',
      status: user?.status ?? 'ACTIVE',
      password: '',
      roleIds: user?.roles.map((r) => r.id) ?? [],
      groupIds: user?.groups.map((g) => g.id) ?? [],
    } as z.input<typeof schema>,
    validators: { onChange: schema, onSubmit: schema },
    // The error shows from `save.error`, so the form doesn't need the rejection
    onSubmit: ({ value }) => save.mutateAsync(value).catch(() => undefined),
  })

  return (
    <Modal
      title={user ? 'Edit user' : 'Add user'}
      description={user ? user.username : 'They can sign in with their username or email.'}
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        // Start from the saved values every time it opens
        form.reset()
        save.reset()
      }}
      trigger={trigger}
      onSubmit={form.handleSubmit}
      footer={
        <>
          <ModalClose render={<Button variant="outline" />}>Cancel</ModalClose>
          <SubmitButton form={form}>Save</SubmitButton>
        </>
      }
    >
      <SaveError error={save.error} />
      <FieldGroup>
        <div className="grid gap-4 sm:grid-cols-2">
          <FieldText form={form} name="username" label="Username" autoComplete="off" />
          <FieldText form={form} name="name" label="Name" autoComplete="off" />
          <FieldText form={form} name="email" label="Email" type="email" autoComplete="off" />
          <FieldText form={form} name="position" label="Position" autoComplete="off" />
          <FieldText
            form={form}
            name="password"
            label="Password"
            type="password"
            autoComplete="new-password"
            description={user ? 'Leave blank to keep the current password.' : undefined}
          />
          <FieldPick form={form} name="status" label="Status" options={statuses} />
        </div>
        <FieldPick
          form={form}
          name="roleIds"
          label="Roles"
          type="multiselect"
          placeholder="Add roles…"
          options={(roles.data ?? []).map((r) => ({ label: r.name, value: r.id }))}
        />
        <FieldPick
          form={form}
          name="groupIds"
          label="Groups"
          type="multiselect"
          placeholder="Add groups…"
          options={pathLabels(groups.data ?? [], (g) => g.parentGroupId).map(({ item, label }) => ({
            label,
            value: item.id,
          }))}
        />
      </FieldGroup>
    </Modal>
  )
}
