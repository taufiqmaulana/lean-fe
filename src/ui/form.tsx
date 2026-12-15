import {
  type AnyFieldApi,
  type AnyFormApi,
  type DeepKeysOfType,
  type ReactFormExtendedApi,
  useField,
  useStore,
} from '@tanstack/react-form'
import type { LucideIcon } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { Button } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { DatePicker } from '@/ui/date-picker'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/ui/field'
import { Input } from '@/ui/input'
import { MultiSelect } from '@/ui/multi-select'
import { RadioGroup, RadioGroupItem } from '@/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/ui/select'
import { Spinner } from '@/ui/spinner'
import { Switch } from '@/ui/switch'
import { Textarea } from '@/ui/textarea'

// ---------------------------------------------------------------------------
// One line per field: <FieldText form={form} name="email" label="Email" />
// `name` only accepts fields whose value fits the component (e.g. FieldDate → Date).
// ---------------------------------------------------------------------------

// biome-ignore lint/suspicious/noExplicitAny: fields don't depend on the form's validator types
type Any = any
type AnyForm<TData> = ReactFormExtendedApi<
  TData,
  Any,
  Any,
  Any,
  Any,
  Any,
  Any,
  Any,
  Any,
  Any,
  Any,
  Any
>

type FieldProps<TData, TValue> = {
  form: AnyForm<TData>
  name: DeepKeysOfType<TData, TValue>
  label: ReactNode
  description?: ReactNode
  disabled?: boolean
}

type Errors = Array<{ message?: string } | undefined>

/** Errors only show once the field is touched; submitting touches every field. */
function useFormField<TValue>(form: AnyFormApi, name: string) {
  // `name` is already checked by FieldProps, so the generic plumbing is skipped here
  const field = useField({ form, name } as Parameters<typeof useField>[0]) as AnyFieldApi
  const { isTouched, isValid, errors } = field.state.meta
  return {
    field,
    value: field.state.value as TValue,
    id: name,
    isInvalid: isTouched && !isValid,
    errors: errors as Errors,
  }
}

function Feedback({
  description,
  isInvalid,
  errors,
}: {
  description?: ReactNode
  isInvalid: boolean
  errors: Errors
}) {
  return (
    <>
      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && <FieldError errors={errors} />}
    </>
  )
}

// ---------------------------------------------------------------------------
// FieldText: text, email, password, number, textarea
// ---------------------------------------------------------------------------

type FieldTextProps<TData> = FieldProps<TData, string | number | undefined> & {
  /** `number` holds `number | undefined`; every other type holds `string`. */
  type?: 'text' | 'email' | 'password' | 'tel' | 'url' | 'number' | 'textarea'
  placeholder?: string
  autoComplete?: string
  /** Textarea only. */
  rows?: number
  min?: number
  max?: number
  step?: number
}

export function FieldText<TData>({
  form,
  name,
  label,
  description,
  disabled,
  type = 'text',
  rows = 3,
  placeholder,
  autoComplete,
  min,
  max,
  step,
}: FieldTextProps<TData>) {
  const { field, value, id, isInvalid, errors } = useFormField<string | number | undefined>(
    form,
    name,
  )
  const common = {
    id,
    name,
    disabled,
    placeholder,
    onBlur: field.handleBlur,
    'aria-invalid': isInvalid,
  }

  return (
    <Field data-invalid={isInvalid} data-disabled={disabled}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {type === 'textarea' ? (
        <Textarea
          {...common}
          rows={rows}
          value={String(value ?? '')}
          onChange={(e) => field.handleChange(e.target.value)}
        />
      ) : (
        <Input
          {...common}
          type={type}
          autoComplete={autoComplete}
          min={min}
          max={max}
          step={step}
          value={value ?? ''}
          onChange={(e) =>
            field.handleChange(
              // Number fields hold `number | undefined`, never a string
              type === 'number'
                ? e.target.value === ''
                  ? undefined
                  : e.target.valueAsNumber
                : e.target.value,
            )
          }
        />
      )}
      <Feedback description={description} isInvalid={isInvalid} errors={errors} />
    </Field>
  )
}

// ---------------------------------------------------------------------------
// FieldDate
// ---------------------------------------------------------------------------

type FieldDateProps<TData> = FieldProps<TData, Date | undefined> & {
  placeholder?: string
  dateFormat?: string
  disabledDays?: ComponentProps<typeof DatePicker>['disabledDays']
}

export function FieldDate<TData>({
  form,
  name,
  label,
  description,
  disabled,
  ...props
}: FieldDateProps<TData>) {
  const { field, value, id, isInvalid, errors } = useFormField<Date | undefined>(form, name)
  return (
    <Field data-invalid={isInvalid} data-disabled={disabled}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <DatePicker
        {...props}
        id={id}
        name={name}
        disabled={disabled}
        value={value}
        onChange={field.handleChange}
        onBlur={field.handleBlur}
        aria-invalid={isInvalid}
      />
      <Feedback description={description} isInvalid={isInvalid} errors={errors} />
    </Field>
  )
}

// ---------------------------------------------------------------------------
// FieldPick: select, multiselect, radio
// ---------------------------------------------------------------------------

export type PickOption = { label: string; value: string; description?: string; icon?: LucideIcon }

type FieldPickProps<TData> = FieldProps<TData, string | string[] | null> & {
  options: PickOption[]
  /** `select` and `radio` hold `string | null`; `multiselect` holds `string[]`. */
  type?: 'select' | 'multiselect' | 'radio'
  placeholder?: string
}

export function FieldPick<TData>({
  form,
  name,
  label,
  description,
  disabled,
  options,
  type = 'select',
  placeholder,
}: FieldPickProps<TData>) {
  const { field, value, id, isInvalid, errors } = useFormField<string | string[] | null>(form, name)

  if (type === 'radio') {
    return (
      <FieldSet data-invalid={isInvalid} data-disabled={disabled}>
        <FieldLegend variant="label">{label}</FieldLegend>
        {description && <FieldDescription>{description}</FieldDescription>}
        <RadioGroup
          name={name}
          disabled={disabled}
          value={value}
          onValueChange={(v) => {
            field.handleChange(v)
            field.handleBlur()
          }}
          aria-invalid={isInvalid}
        >
          {options.map((option) => (
            <Field key={option.value} orientation="horizontal">
              <RadioGroupItem
                id={`${id}-${option.value}`}
                value={option.value}
                aria-invalid={isInvalid}
              />
              <FieldContent>
                <FieldLabel htmlFor={`${id}-${option.value}`}>{option.label}</FieldLabel>
                {option.description && <FieldDescription>{option.description}</FieldDescription>}
              </FieldContent>
            </Field>
          ))}
        </RadioGroup>
        {isInvalid && <FieldError errors={errors} />}
      </FieldSet>
    )
  }

  return (
    <Field data-invalid={isInvalid} data-disabled={disabled}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {type === 'multiselect' ? (
        <MultiSelect
          id={id}
          name={name}
          disabled={disabled}
          options={options}
          value={Array.isArray(value) ? value : []}
          onChange={field.handleChange}
          onBlur={field.handleBlur}
          placeholder={placeholder}
          aria-invalid={isInvalid}
        />
      ) : (
        <Select
          // The null item gives the trigger its placeholder label
          items={[{ label: placeholder ?? 'Select…', value: null }, ...options]}
          name={name}
          disabled={disabled}
          value={value as string | null}
          onValueChange={(v) => field.handleChange(v)}
          onOpenChange={(open) => !open && field.handleBlur()}
        >
          <SelectTrigger id={id} aria-invalid={isInvalid} className="w-full">
            <SelectValue>
              {(selected: string | null) => {
                const option = options.find((o) => o.value === selected)
                if (!option) return placeholder ?? 'Select…'
                return (
                  <>
                    {option.icon && <option.icon />}
                    {option.label}
                  </>
                )
              }}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.icon && <option.icon />}
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      )}
      <Feedback description={description} isInvalid={isInvalid} errors={errors} />
    </Field>
  )
}

// ---------------------------------------------------------------------------
// FieldCheck: checkbox, switch
// ---------------------------------------------------------------------------

type FieldCheckProps<TData> = FieldProps<TData, boolean> & {
  type?: 'checkbox' | 'switch'
}

export function FieldCheck<TData>({
  form,
  name,
  label,
  description,
  disabled,
  type = 'checkbox',
}: FieldCheckProps<TData>) {
  const { field, value, id, isInvalid, errors } = useFormField<boolean>(form, name)
  const control = {
    id,
    name,
    disabled,
    checked: value,
    onCheckedChange: (checked: boolean) => {
      field.handleChange(checked)
      // Toggling is the whole interaction, so count it as touched right away
      field.handleBlur()
    },
    'aria-invalid': isInvalid,
  }
  const content = (
    <FieldContent>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Feedback description={description} isInvalid={isInvalid} errors={errors} />
    </FieldContent>
  )

  return (
    <Field orientation="horizontal" data-invalid={isInvalid} data-disabled={disabled}>
      {type === 'switch' ? (
        <>
          {content}
          <Switch {...control} />
        </>
      ) : (
        <>
          <Checkbox {...control} />
          {content}
        </>
      )}
    </Field>
  )
}

// ---------------------------------------------------------------------------
// SubmitButton: disabled with a spinner while the form submits
// ---------------------------------------------------------------------------

export function SubmitButton<TData>({
  form,
  children,
  ...props
}: Omit<ComponentProps<typeof Button>, 'form'> & { form: AnyForm<TData> }) {
  const isSubmitting = useStore(form.store, (s) => s.isSubmitting)
  return (
    <Button type="submit" disabled={isSubmitting} {...props}>
      {isSubmitting && <Spinner data-icon="inline-start" />}
      {children}
    </Button>
  )
}
