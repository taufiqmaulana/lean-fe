import { cn } from 'cn'
import type { ReactElement, ReactNode } from 'react'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/ui/dialog'

const sizes = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
  xl: 'sm:max-w-4xl',
  full: 'sm:max-w-[calc(100%-2rem)] sm:h-[calc(100svh-2rem)]',
} as const

type ModalProps = {
  title: ReactNode
  description?: ReactNode
  /** Max width from `sm` (384px) to `xl` (896px); `full` fills the viewport. Default `md`. */
  size?: keyof typeof sizes
  /** Element that opens the modal, e.g. `<Button>Edit</Button>`. Omit when controlling `open`. */
  trigger?: ReactElement
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Actions at the bottom, e.g. Cancel and Save. Wrap a button in `ModalClose` to close on click. */
  footer?: ReactNode
  /** Wraps the body and footer in a <form>, so a submit button in the footer and Enter both submit. */
  onSubmit?: () => void
  children?: ReactNode
  className?: string
}

export function Modal({
  title,
  description,
  size = 'md',
  trigger,
  open,
  defaultOpen,
  onOpenChange,
  footer,
  onSubmit,
  children,
  className,
}: ModalProps) {
  const body = (
    <>
      {children && (
        <div className="-mx-4 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4">
          {children}
        </div>
      )}
      {footer && <DialogFooter>{footer}</DialogFooter>}
    </>
  )

  return (
    <Dialog open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger render={trigger} />}
      {/* Flex column capped at the viewport: header and footer stay put, the body scrolls */}
      <DialogContent
        data-size={size}
        className={cn('flex max-h-[calc(100svh-2rem)] flex-col', sizes[size], className)}
      >
        <DialogHeader className="pr-8">
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {onSubmit ? (
          // `contents` keeps body and footer as direct flex children for the scroll layout
          <form
            noValidate
            className="contents"
            onSubmit={(event) => {
              event.preventDefault()
              onSubmit()
            }}
          >
            {body}
          </form>
        ) : (
          body
        )}
      </DialogContent>
    </Dialog>
  )
}

/** Closes the surrounding Modal when clicked: `<ModalClose render={<Button variant="outline" />}>Cancel</ModalClose>` */
export const ModalClose = DialogClose
