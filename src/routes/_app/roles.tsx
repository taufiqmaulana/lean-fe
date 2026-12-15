import { useForm } from '@tanstack/react-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { PencilIcon, PlusIcon, Trash2Icon } from 'lucide-react'
import { type ReactElement, useState } from 'react'
import { z } from 'zod'
import { formatDate, type Permission, pathLabels, type Role } from '@/lib/admin'
import { api, fetchAll, fetchPage } from '@/lib/api'
import { Button } from '@/ui/button'
import { ConfirmDelete } from '@/ui/confirm-delete'
import { createColumns, DataTable } from '@/ui/data-table'
import { FieldGroup } from '@/ui/field'
import { FieldPick, FieldText, SubmitButton } from '@/ui/form'
import { Modal, ModalClose } from '@/ui/modal'
import { Page } from '@/ui/page'
import { SaveError } from '@/ui/save-error'

export const Route = createFileRoute('/_app/roles')({
  component: Roles,
})

const col = createColumns<Role>()

const columns = col.columns([
  col.accessor('name', {
    header: 'Name',
    size: 200,
    meta: { filter: { type: 'text', placeholder: 'Search…' } },
  }),
  col.accessor('description', {
    header: 'Description',
    size: 320,
    meta: { filter: { type: 'text', placeholder: 'Search…' } },
  }),
  col.accessor('permissionIds', {
    header: 'Permissions',
    size: 120,
    enableSorting: false,
    cell: ({ getValue }) => getValue().length,
  }),
  col.accessor('updatedDate', {
    header: 'Updated',
    size: 180,
    cell: ({ getValue }) => formatDate(getValue()),
  }),
  col.display({
    id: 'actions',
    size: 96,
    enableResizing: false,
    cell: ({ row }) => <RoleActions role={row.original} />,
  }),
])

function Roles() {
  return (
    <Page
      title="Roles"
      description="A role grants permissions, and with them menu entries, to its users."
      toolbar={
        <RoleDialog
          trigger={
            <Button>
              <PlusIcon data-icon="inline-start" />
              Add role
            </Button>
          }
        />
      }
    >
      <DataTable
        columns={columns}
        queryKey={['roles']}
        fetchPage={fetchPage<Role>('/roles')}
        getRowId={(role) => role.id}
      />
    </Page>
  )
}

function RoleActions({ role }: { role: Role }) {
  const queryClient = useQueryClient()
  return (
    <div className="flex justify-end gap-1">
      <RoleDialog
        role={role}
        trigger={
          <Button variant="ghost" size="icon-sm" aria-label={`Edit ${role.name}`}>
            <PencilIcon />
          </Button>
        }
      />
      <ConfirmDelete
        title="Delete role?"
        description={`${role.name} will be removed from every user that has it.`}
        onConfirm={async () => {
          await api.delete(`/roles/${role.id}`)
          await queryClient.invalidateQueries({ queryKey: ['roles'] })
        }}
        trigger={
          <Button variant="ghost" size="icon-sm" aria-label={`Delete ${role.name}`}>
            <Trash2Icon />
          </Button>
        }
      />
    </div>
  )
}

const roleSchema = z.object({
  name: z.string().trim().min(1, 'Name is required.'),
  description: z.string(),
  permissionIds: z.array(z.string()),
})

function RoleDialog({ role, trigger }: { role?: Role; trigger: ReactElement }) {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()

  const permissions = useQuery({
    queryKey: ['permissions', 'all'],
    queryFn: ({ signal }) => fetchAll<Permission>('/permissions', signal),
    enabled: open,
  })

  const save = useMutation({
    mutationFn: (value: z.infer<typeof roleSchema>) =>
      api.post('/roles', { ...value, id: role?.id, description: value.description || null }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['roles'] })
      // Granted permissions shape the menu, which may be the current user's
      await queryClient.invalidateQueries({ queryKey: ['me'] })
      setOpen(false)
    },
  })

  const form = useForm({
    defaultValues: {
      name: role?.name ?? '',
      description: role?.description ?? '',
      permissionIds: role?.permissionIds ?? [],
    },
    validators: { onChange: roleSchema, onSubmit: roleSchema },
    onSubmit: ({ value }) => save.mutateAsync(value).catch(() => undefined),
  })

  return (
    <Modal
      title={role ? 'Edit role' : 'Add role'}
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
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
        <FieldText form={form} name="name" label="Name" autoComplete="off" />
        <FieldText form={form} name="description" label="Description" type="textarea" />
        <FieldPick
          form={form}
          name="permissionIds"
          label="Permissions"
          type="multiselect"
          placeholder="Add permissions…"
          description="Granting a page also shows its parent entries in the menu."
          options={pathLabels(permissions.data ?? [], (p) => p.parentId).map(({ item, label }) => ({
            label,
            value: item.id,
          }))}
        />
      </FieldGroup>
    </Modal>
  )
}
