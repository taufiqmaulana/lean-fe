import { useMutation } from '@tanstack/react-query'
import { CircleAlertIcon } from 'lucide-react'
import { type ReactElement, type ReactNode, useState } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@/ui/alert'
import { Button } from '@/ui/button'
import { Modal, ModalClose } from '@/ui/modal'
import { Spinner } from '@/ui/spinner'

type ConfirmDeleteProps = {
  title: ReactNode
  description: ReactNode
  /** Runs the delete; the dialog closes when it resolves and shows the error when it fails. */
  onConfirm: () => Promise<unknown>
  /** Element that opens the dialog, e.g. an icon button. */
  trigger: ReactElement
  confirmLabel?: string
}

export function ConfirmDelete({
  title,
  description,
  onConfirm,
  trigger,
  confirmLabel = 'Delete',
}: ConfirmDeleteProps) {
  const [open, setOpen] = useState(false)
  const action = useMutation({ mutationFn: onConfirm, onSuccess: () => setOpen(false) })

  return (
    <Modal
      title={title}
      description={description}
      size="sm"
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        action.reset()
      }}
      trigger={trigger}
      footer={
        <>
          <ModalClose render={<Button variant="outline" />}>Cancel</ModalClose>
          <Button variant="destructive" disabled={action.isPending} onClick={() => action.mutate()}>
            {action.isPending && <Spinner data-icon="inline-start" />}
            {confirmLabel}
          </Button>
        </>
      }
    >
      {action.isError && (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>Couldn&apos;t {confirmLabel.toLowerCase()}</AlertTitle>
          <AlertDescription>{action.error.message}</AlertDescription>
        </Alert>
      )}
    </Modal>
  )
}
