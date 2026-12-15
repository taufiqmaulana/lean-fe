import type { LucideIcon } from 'lucide-react'
import { Fragment, useMemo } from 'react'
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from '@/ui/combobox'

export type MultiSelectOption = { label: string; value: string; icon?: LucideIcon }

type MultiSelectProps = {
  options: MultiSelectOption[]
  value: string[]
  onChange: (value: string[]) => void
  onBlur?: () => void
  placeholder?: string
  emptyText?: string
  id?: string
  name?: string
  disabled?: boolean
  'aria-invalid'?: boolean
  className?: string
}

/** Searchable multi-select that shows the picked options as removable chips. */
export function MultiSelect({
  options,
  value,
  onChange,
  onBlur,
  placeholder = 'Select…',
  emptyText = 'No matches.',
  id,
  name,
  disabled,
  'aria-invalid': ariaInvalid,
  className,
}: MultiSelectProps) {
  const anchor = useComboboxAnchor()
  const byValue = useMemo(() => new Map(options.map((o) => [o.value, o])), [options])
  // Items are plain values so the form state stays a string[]; labels are looked up
  const items = useMemo(() => options.map((o) => o.value), [options])
  const toLabel = (item: string) => byValue.get(item)?.label ?? item
  const iconOf = (item: string) => byValue.get(item)?.icon

  return (
    <Combobox
      multiple
      autoHighlight
      items={items}
      value={value}
      onValueChange={onChange}
      itemToStringLabel={toLabel}
      name={name}
      disabled={disabled}
    >
      <ComboboxChips ref={anchor} className={className}>
        <ComboboxValue>
          {(selected: string[]) => (
            <Fragment>
              {selected.map((item) => (
                <ComboboxChip key={item}>
                  <OptionIcon icon={iconOf(item)} className="size-3" />
                  {toLabel(item)}
                </ComboboxChip>
              ))}
              <ComboboxChipsInput
                id={id}
                onBlur={onBlur}
                aria-invalid={ariaInvalid}
                placeholder={selected.length ? undefined : placeholder}
              />
            </Fragment>
          )}
        </ComboboxValue>
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>
        <ComboboxEmpty>{emptyText}</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              <OptionIcon icon={iconOf(item)} />
              {toLabel(item)}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

function OptionIcon({ icon: Icon, className }: { icon?: LucideIcon; className?: string }) {
  return Icon ? <Icon className={className} /> : null
}
