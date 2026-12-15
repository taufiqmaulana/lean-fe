import { useForm } from '@tanstack/react-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { ListTreeIcon, PencilIcon, PlusIcon, Trash2Icon } from 'lucide-react'
import { type ReactElement, useState } from 'react'
import { z } from 'zod'
import { buildTree, type Permission, pathLabels, type TreeNode } from '@/lib/admin'
import { api, fetchAll } from '@/lib/api'
import { menuIcons } from '@/lib/app'
import { Badge } from '@/ui/badge'
import { Button } from '@/ui/button'
import { ConfirmDelete } from '@/ui/confirm-delete'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/ui/empty'
import { FieldGroup } from '@/ui/field'
import { FieldPick, FieldText, type PickOption, SubmitButton } from '@/ui/form'
import { Modal, ModalClose } from '@/ui/modal'
import { Page } from '@/ui/page'
import { SaveError } from '@/ui/save-error'
import { Skeleton } from '@/ui/skeleton'

export const Route = createFileRoute('/_app/permissions')({
  component: Permissions,
})

/** The whole tree is small, so it loads at once; dialogs reuse it for the parent picker. */
const allPermissions = ['permissions', 'all'] as const

function usePermissions() {
  return useQuery({
    queryKey: allPermissions,
    queryFn: ({ signal }) => fetchAll<Permission>('/permissions', signal),
  })
}

function Permissions() {
  const permissions = usePermissions()

  return (
    <Page
      title="Permissions"
      description="The menu tree. A role granted an entry shows it in the menu and can use its page."
      toolbar={
        <PermissionDialog
          trigger={
            <Button>
              <PlusIcon data-icon="inline-start" />
              Add permission
            </Button>
          }
        />
      }
    >
      <PermissionTree query={permissions} />
    </Page>
  )
}

function PermissionTree({ query }: { query: ReturnType<typeof usePermissions> }) {
  if (query.isPending) {
    return (
      <div className="flex flex-col gap-2">
        {['a', 'b', 'c', 'd'].map((key) => (
          <Skeleton key={key} className="h-10 w-full" />
        ))}
      </div>
    )
  }
  if (query.isError) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyTitle>Couldn&apos;t load permissions</EmptyTitle>
          <EmptyDescription>{query.error.message}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline" size="sm" onClick={() => query.refetch()}>
            Try again
          </Button>
        </EmptyContent>
      </Empty>
    )
  }
  if (query.data.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <ListTreeIcon />
          </EmptyMedia>
          <EmptyTitle>No permissions yet</EmptyTitle>
          <EmptyDescription>Add one to start building the menu.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }
  return (
    <ul className="divide-border rounded-lg border">
      <Nodes nodes={buildTree(query.data, (p) => p.parentId)} />
    </ul>
  )
}

function Nodes({ nodes }: { nodes: TreeNode<Permission>[] }) {
  return nodes.map((node) => (
    <li key={node.id} className="border-b last:border-b-0">
      <PermissionRow permission={node} />
      {node.children.length > 0 && (
        <ul className="border-t pl-6">
          <Nodes nodes={node.children} />
        </ul>
      )}
    </li>
  ))
}

function PermissionRow({ permission }: { permission: Permission }) {
  const queryClient = useQueryClient()
  const Icon = permission.icon ? menuIcons[permission.icon] : undefined

  return (
    <div className="hover:bg-muted/50 flex min-h-11 items-center gap-3 px-3 py-1.5">
      <span className="text-muted-foreground flex size-4 shrink-0 items-center">
        {Icon && <Icon className="size-4" />}
      </span>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
        <span className="truncate text-sm font-medium">{permission.name}</span>
        {permission.path && (
          <Badge variant="outline" className="font-mono">
            {permission.path}
          </Badge>
        )}
      </div>
      <span className="text-muted-foreground hidden text-xs tabular-nums sm:block">
        #{permission.position}
      </span>
      <div className="flex shrink-0 gap-1">
        <PermissionDialog
          parentId={permission.id}
          trigger={
            <Button variant="ghost" size="icon-sm" aria-label={`Add under ${permission.name}`}>
              <PlusIcon />
            </Button>
          }
        />
        <PermissionDialog
          permission={permission}
          trigger={
            <Button variant="ghost" size="icon-sm" aria-label={`Edit ${permission.name}`}>
              <PencilIcon />
            </Button>
          }
        />
        <ConfirmDelete
          title="Delete permission?"
          description={`${permission.name} will be removed from the menu and from every role.`}
          onConfirm={async () => {
            await api.delete(`/permissions/${permission.id}`)
            await queryClient.invalidateQueries({ queryKey: ['permissions'] })
            await queryClient.invalidateQueries({ queryKey: ['me'] })
          }}
          trigger={
            <Button variant="ghost" size="icon-sm" aria-label={`Delete ${permission.name}`}>
              <Trash2Icon />
            </Button>
          }
        />
      </div>
    </div>
  )
}

/** Selects can't go back to empty, so "none" is an option of its own. */
const none = ''

const iconOptions: PickOption[] = [
  { label: 'No icon', value: none },
  ...Object.entries(menuIcons).map(([name, icon]) => ({ label: name, value: name, icon })),
]

const permissionSchema = z.object({
  name: z.string().trim().min(1, 'Name is required.'),
  path: z.union([z.literal(''), z.string().regex(/^\//, 'Start the path with /.')]),
  parentId: z.string().nullable(),
  icon: z.string().nullable(),
  position: z.number('Enter a number.').int('Use a whole number.'),
})

type PermissionDialogProps = {
  /** Edit this permission; omit to add one. */
  permission?: Permission
  /** Parent preselected for a new permission. */
  parentId?: string
  trigger: ReactElement
}

function PermissionDialog({ permission, parentId, trigger }: PermissionDialogProps) {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const permissions = usePermissions()

  const parentOptions = pathLabels(permissions.data ?? [], (p) => p.parentId)
    .filter(({ item }) => item.id !== permission?.id)
    .map(({ item, label }) => ({ label, value: item.id }))

  const save = useMutation({
    mutationFn: (value: z.infer<typeof permissionSchema>) =>
      api.post('/permissions', {
        ...value,
        id: permission?.id,
        path: value.path || null,
        parentId: value.parentId || null,
        icon: value.icon || null,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['permissions'] })
      await queryClient.invalidateQueries({ queryKey: ['me'] })
      setOpen(false)
    },
  })

  const form = useForm({
    defaultValues: {
      name: permission?.name ?? '',
      path: permission?.path ?? '',
      parentId: permission?.parentId ?? parentId ?? none,
      icon: permission?.icon ?? none,
      position: permission?.position ?? 0,
    } as z.input<typeof permissionSchema>,
    validators: { onChange: permissionSchema, onSubmit: permissionSchema },
    onSubmit: ({ value }) => save.mutateAsync(permissionSchema.parse(value)).catch(() => undefined),
  })

  return (
    <Modal
      title={permission ? 'Edit permission' : 'Add permission'}
      description="Entries with a path are pages; entries without one group others in the menu."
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
        <FieldText
          form={form}
          name="path"
          label="Path"
          placeholder="/reports"
          autoComplete="off"
          description="The page URL. Its API is open to roles granted this path."
        />
        <FieldPick
          form={form}
          name="parentId"
          label="Parent"
          options={[{ label: 'None (top level)', value: none }, ...parentOptions]}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <FieldPick form={form} name="icon" label="Icon" options={iconOptions} />
          <FieldText
            form={form}
            name="position"
            label="Position"
            type="number"
            step={1}
            description="Lower comes first."
          />
        </div>
      </FieldGroup>
    </Modal>
  )
}
