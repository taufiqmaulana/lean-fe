import { useForm } from '@tanstack/react-form'
import { createFileRoute } from '@tanstack/react-router'
import { DownloadIcon, EyeIcon, PencilIcon, PlusIcon, ShieldIcon } from 'lucide-react'
import { useState } from 'react'
import { z } from 'zod'
import { fetchUsers, type User } from '@/lib/demo'
import { Badge } from '@/ui/badge'
import { Button } from '@/ui/button'
import { createColumns, DataTable } from '@/ui/data-table'
import { FieldGroup } from '@/ui/field'
import { FieldPick, FieldText, type PickOption, SubmitButton } from '@/ui/form'
import { Modal, ModalClose } from '@/ui/modal'
import { Page } from '@/ui/page'

export const Route = createFileRoute('/_app/users')({
  component: Users,
})

const col = createColumns<User>()

// Module scope keeps column definitions stable between renders
const columns = col.columns([
  col.accessor('name', {
    header: 'Name',
    size: 220,
    meta: { filter: { type: 'text', placeholder: 'Search name…' } },
  }),
  col.accessor('email', {
    header: 'Email',
    size: 280,
    meta: { filter: { type: 'text', placeholder: 'Search email…' } },
  }),
  col.accessor('role', {
    header: 'Role',
    size: 140,
    meta: {
      filter: {
        type: 'select',
        options: [
          { label: 'Admin', value: 'Admin' },
          { label: 'Editor', value: 'Editor' },
          { label: 'Viewer', value: 'Viewer' },
        ],
      },
    },
  }),
  col.accessor('status', {
    header: 'Status',
    size: 140,
    cell: ({ getValue }) => {
      const status = getValue()
      return (
        <Badge
          variant={status === 'active' ? 'default' : status === 'invited' ? 'secondary' : 'outline'}
        >
          {status}
        </Badge>
      )
    },
    meta: {
      filter: {
        type: 'select',
        options: [
          { label: 'Active', value: 'active' },
          { label: 'Inactive', value: 'inactive' },
          { label: 'Invited', value: 'invited' },
        ],
      },
    },
  }),
  col.accessor('createdAt', {
    header: 'Joined',
    size: 140,
    cell: ({ getValue }) => new Date(getValue()).toLocaleDateString(),
  }),
])

function Users() {
  return (
    <Page
      title="Users"
      description="Server-side filtered, sorted and infinitely scrolled."
      toolbar={<AddUserModal />}
    >
      <DataTable
        columns={columns}
        queryKey={['users']}
        fetchPage={fetchUsers}
        getRowId={(user) => user.id}
        toolbar={({ filters, total }) => (
          <Button
            variant="outline"
            size="sm"
            onClick={() => alert(`Export ${total} rows with ${JSON.stringify(filters)}`)}
          >
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
        )}
      />
    </Page>
  )
}

const roles: PickOption[] = [
  { label: 'Admin', value: 'Admin', icon: ShieldIcon },
  { label: 'Editor', value: 'Editor', icon: PencilIcon },
  { label: 'Viewer', value: 'Viewer', icon: EyeIcon },
]

const userSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.'),
  email: z.email('Enter a valid email address.'),
  role: z
    .string()
    .nullable()
    .refine((v) => v !== null, 'Choose a role.'),
})

function AddUserModal() {
  const [open, setOpen] = useState(false)
  const form = useForm({
    defaultValues: { name: '', email: '', role: null } as z.input<typeof userSchema>,
    validators: { onChange: userSchema, onSubmit: userSchema },
    onSubmit: async ({ formApi }) => {
      // Stand-in for a create-user API call
      await new Promise((resolve) => setTimeout(resolve, 600))
      setOpen(false)
      formApi.reset()
    },
  })

  return (
    <Modal
      title="Add user"
      description="They'll get an email invite to set their password."
      size="sm"
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        // Cancel / Escape / outside click: discard what was typed
        if (!next) form.reset()
      }}
      trigger={
        <Button>
          <PlusIcon data-icon="inline-start" />
          Add user
        </Button>
      }
      onSubmit={form.handleSubmit}
      footer={
        <>
          <ModalClose render={<Button variant="outline" />}>Cancel</ModalClose>
          <SubmitButton form={form}>Add user</SubmitButton>
        </>
      }
    >
      <FieldGroup>
        <FieldText form={form} name="name" label="Name" autoComplete="off" />
        <FieldText form={form} name="email" label="Email" type="email" autoComplete="off" />
        <FieldPick
          form={form}
          name="role"
          label="Role"
          options={roles}
          placeholder="Select a role"
        />
      </FieldGroup>
    </Modal>
  )
}
