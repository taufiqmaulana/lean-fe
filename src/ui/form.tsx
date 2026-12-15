import { createFormHook, createFormHookContexts } from '@tanstack/react-form'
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
// Form hook: `const form = useAppForm({...})`, then
// <form.AppField name="email">{(f) => <f.FieldText label="Email" />}</form.AppField>
// Each field component reads its value, handlers and errors from context.
// ---------------------------------------------------------------------------

const { fieldContext, formContext, useFieldContext, useFormContext } = createFormHookContexts()

type BaseProps = {
  label: ReactNode
  description?: ReactNode
  disabled?: boolean
}

/** Shared field state: errors only show once the field is touched (submit touches all). */
function useFieldState<T>() {
  const field = useFieldContext<T>()
  const { isTouched, isValid, errors } = field.state.meta
  const isInvalid = isTouched && !isValid
  return {
    field,
    id: field.name,
    isInvalid,
    errors: errors as Array<{ message?: string } | undefined>,
  }
}

function Feedback({
  description,
  isInvalid,
  errors,
}: {
  description?: ReactNode
  isInvalid: boolean
  errors: Array<{ message?: string } | undefined>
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

type FieldTextProps = BaseProps & {
  type?: 'text' | 'email' | 'password' | 'tel' | 'url' | 'number' | 'textarea'
  placeholder?: string
  autoComplete?: string
  /** Textarea only. */
  rows?: number
  min?: number
  max?: number
  step?: number
}

function FieldText({
  label,
  description,
  disabled,
  type = 'text',
  rows = 3,
  ...props
}: FieldTextProps) {
  const { field, id, isInvalid, errors } = useFieldState<string | number | undefined>()
  const common = {
    id,
    name: field.name,
    disabled,
    placeholder: props.placeholder,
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
          value={String(field.state.value ?? '')}
          onChange={(e) => field.handleChange(e.target.value)}
        />
      ) : (
        <Input
          {...common}
          type={type}
          autoComplete={props.autoComplete}
          min={props.min}
          max={props.max}
          step={props.step}
          value={field.state.value ?? ''}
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

type FieldDateProps = BaseProps & {
  placeholder?: string
  dateFormat?: string
  disabledDays?: ComponentProps<typeof DatePicker>['disabledDays']
}

function FieldDate({ label, description, disabled, ...props }: FieldDateProps) {
  const { field, id, isInvalid, errors } = useFieldState<Date | undefined>()
  return (
    <Field data-invalid={isInvalid} data-disabled={disabled}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <DatePicker
        {...props}
        id={id}
        name={field.name}
        disabled={disabled}
        value={field.state.value}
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

export type PickOption = { label: string; value: string; description?: string }

type FieldPickProps = BaseProps & {
  options: PickOption[]
  /** `select` and `radio` hold `string | null`; `multiselect` holds `string[]`. */
  type?: 'select' | 'multiselect' | 'radio'
  placeholder?: string
}

function FieldPick({
  label,
  description,
  disabled,
  options,
  type = 'select',
  placeholder,
}: FieldPickProps) {
  const { field, id, isInvalid, errors } = useFieldState<string | string[] | null>()

  if (type === 'radio') {
    return (
      <FieldSet data-invalid={isInvalid} data-disabled={disabled}>
        <FieldLegend variant="label">{label}</FieldLegend>
        {description && <FieldDescription>{description}</FieldDescription>}
        <RadioGroup
          name={field.name}
          disabled={disabled}
          value={field.state.value}
          onValueChange={(v) => {
            field.handleChange(v as string)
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
          name={field.name}
          disabled={disabled}
          options={options}
          value={(field.state.value as string[] | null) ?? []}
          onChange={field.handleChange}
          onBlur={field.handleBlur}
          placeholder={placeholder}
          aria-invalid={isInvalid}
        />
      ) : (
        <Select
          // The null item gives the trigger its placeholder label
          items={[{ label: placeholder ?? 'Select…', value: null }, ...options]}
          name={field.name}
          disabled={disabled}
          value={field.state.value as string | null}
          onValueChange={(v) => field.handleChange(v)}
          onOpenChange={(open) => !open && field.handleBlur()}
        >
          <SelectTrigger id={id} aria-invalid={isInvalid} className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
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

type FieldCheckProps = BaseProps & {
  type?: 'checkbox' | 'switch'
}

function FieldCheck({ label, description, disabled, type = 'checkbox' }: FieldCheckProps) {
  const { field, id, isInvalid, errors } = useFieldState<boolean>()
  const control = {
    id,
    name: field.name,
    disabled,
    checked: field.state.value,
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
// Form-level components: <form.AppForm><form.SubmitButton>Save</form.SubmitButton></form.AppForm>
// ---------------------------------------------------------------------------

function SubmitButton({ children, ...props }: ComponentProps<typeof Button>) {
  const form = useFormContext()
  return (
    <form.Subscribe selector={(s) => s.isSubmitting}>
      {(isSubmitting) => (
        <Button type="submit" disabled={isSubmitting} {...props}>
          {isSubmitting && <Spinner data-icon="inline-start" />}
          {children}
        </Button>
      )}
    </form.Subscribe>
  )
}

export const { useAppForm, withForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { FieldText, FieldDate, FieldPick, FieldCheck },
  formComponents: { SubmitButton },
})
