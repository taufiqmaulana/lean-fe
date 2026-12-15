import { cn } from 'cn'
import { format } from 'date-fns'
import { CalendarIcon } from 'lucide-react'
import { type ComponentProps, useState } from 'react'
import { Button } from '@/ui/button'
import { Calendar } from '@/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/ui/popover'

type DatePickerProps = {
  value: Date | undefined
  onChange: (date: Date | undefined) => void
  /** Called when the picker closes, so forms can mark the field as touched. */
  onBlur?: () => void
  placeholder?: string
  /** date-fns format for the button label. */
  dateFormat?: string
  /** Days that can't be picked, e.g. `{ after: new Date() }`. */
  disabledDays?: ComponentProps<typeof Calendar>['disabled']
  id?: string
  name?: string
  disabled?: boolean
  'aria-invalid'?: boolean
  className?: string
}

export function DatePicker({
  value,
  onChange,
  onBlur,
  placeholder = 'Pick a date',
  dateFormat = 'PPP',
  disabledDays,
  id,
  name,
  disabled,
  'aria-invalid': ariaInvalid,
  className,
}: DatePickerProps) {
  const [open, setOpen] = useState(false)

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) onBlur?.()
      }}
    >
      <PopoverTrigger
        render={
          <Button
            id={id}
            name={name}
            variant="outline"
            disabled={disabled}
            aria-invalid={ariaInvalid}
            className={cn(
              'justify-start font-normal',
              !value && 'text-muted-foreground',
              className,
            )}
          />
        }
      >
        <CalendarIcon data-icon="inline-start" />
        {value ? format(value, dateFormat) : placeholder}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          captionLayout="dropdown"
          selected={value}
          defaultMonth={value}
          disabled={disabledDays}
          onSelect={(date) => {
            onChange(date)
            setOpen(false)
            onBlur?.()
          }}
        />
      </PopoverContent>
    </Popover>
  )
}
