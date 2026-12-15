import { useForm } from '@tanstack/react-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { PencilIcon, PlusIcon, Trash2Icon } from 'lucide-react'
import { type ReactElement, useState } from 'react'
import { z } from 'zod'
import { formatDate, type Group, pathLabels } from '@/lib/admin'
import { api, fetchAll, fetchPage } from '@/lib/api'
import { Button } from '@/ui/button'
import { ConfirmDelete } from '@/ui/confirm-delete'
import { createColumns, DataTable } from '@/ui/data-table'
import { FieldGroup } from '@/ui/field'
import { FieldPick, FieldText, SubmitButton } from '@/ui/form'
import { Modal, ModalClose } from '@/ui/modal'
import { Page } from '@/ui/page'
import { SaveError } from '@/ui/save-error'

export const Route = createFileRoute('/_app/groups')({
  component: Groups,
})

const col = createColumns<Group>()

const columns = col.columns([
  col.accessor('name', {
    header: 'Name',
    size: 200,
    meta: { filter: { type: 'text', placeholder: 'Search…' } },
  }),
  col.accessor('description', {
    header: 'Description',
    size: 300,
    meta: { filter: { type: 'text', placeholder: 'Search…' } },
  }),
  col.accessor('parentGroupName', {
    header: 'Parent group',
    size: 200,
    enableSorting: false,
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
    cell: ({ row }) => <GroupActions group={row.original} />,
  }),
])

function Groups() {
  return (
    <Page
      title="Groups"
      description="Organize users into teams or departments, nested as deep as needed."
      toolbar={
        <GroupDialog
          trigger={
            <Button>
              <PlusIcon data-icon="inline-start" />
              Add group
            </Button>
          }
        />
      }
    >
      <DataTable
        columns={columns}
        queryKey={['groups']}
        fetchPage={fetchPage<Group>('/groups')}
        getRowId={(group) => group.id}
      />
    </Page>
  )
}

function GroupActions({ group }: { group: Group }) {
  const queryClient = useQueryClient()
  return (
    <div className="flex justify-end gap-1">
      <GroupDialog
        group={group}
        trigger={
          <Button variant="ghost" size="icon-sm" aria-label={`Edit ${group.name}`}>
            <PencilIcon />
          </Button>
        }
      />
      <ConfirmDelete
        title="Delete group?"
        description={`${group.name} will be removed and its members taken out of it.`}
        onConfirm={async () => {
          await api.delete(`/groups/${group.id}`)
          await queryClient.invalidateQueries({ queryKey: ['groups'] })
        }}
        trigger={
          <Button variant="ghost" size="icon-sm" aria-label={`Delete ${group.name}`}>
            <Trash2Icon />
          </Button>
        }
      />
    </div>
  )
}

/** The select can't go back to empty, so "no parent" is an option of its own. */
const topLevel = ''

const groupSchema = z.object({
  name: z.string().trim().min(1, 'Name is required.'),
  description: z.string(),
  parentGroupId: z.string().nullable(),
})

function GroupDialog({ group, trigger }: { group?: Group; trigger: ReactElement }) {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()

  const groups = useQuery({
    queryKey: ['groups', 'all'],
    queryFn: ({ signal }) => fetchAll<Group>('/groups', signal),
    enabled: open,
  })
  const parentOptions = pathLabels(groups.data ?? [], (g) => g.parentGroupId)
    .filter(({ item }) => item.id !== group?.id)
    .map(({ item, label }) => ({ label, value: item.id }))

  const save = useMutation({
    mutationFn: (value: z.infer<typeof groupSchema>) =>
      api.post('/groups', {
        ...value,
        id: group?.id,
        description: value.description || null,
        parentGroupId: value.parentGroupId || null,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['groups'] })
      setOpen(false)
    },
  })

  const form = useForm({
    defaultValues: {
      name: group?.name ?? '',
      description: group?.description ?? '',
      parentGroupId: group?.parentGroupId ?? topLevel,
    } as z.infer<typeof groupSchema>,
    validators: { onChange: groupSchema, onSubmit: groupSchema },
    onSubmit: ({ value }) => save.mutateAsync(value).catch(() => undefined),
  })

  return (
    <Modal
      title={group ? 'Edit group' : 'Add group'}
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
          name="parentGroupId"
          label="Parent group"
          options={[{ label: 'None (top level)', value: topLevel }, ...parentOptions]}
        />
      </FieldGroup>
    </Modal>
  )
}
