import { useForm } from '@tanstack/react-form'
import { createFileRoute } from '@tanstack/react-router'
import { differenceInYears, format } from 'date-fns'
import { CheckCircle2Icon } from 'lucide-react'
import { useState } from 'react'
import { z } from 'zod'
import { Alert, AlertDescription, AlertTitle } from '@/ui/alert'
import { Button } from '@/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/ui/card'
import { Checkbox } from '@/ui/checkbox'
import { DatePicker } from '@/ui/date-picker'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from '@/ui/field'
import { Input } from '@/ui/input'
import { MultiSelect } from '@/ui/multi-select'
import { Page } from '@/ui/page'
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

export const Route = createFileRoute('/_app/forms')({
  component: FormsPage,
})

const roles = [
  { label: 'Select a role', value: null },
  { label: 'Admin', value: 'admin' },
  { label: 'Editor', value: 'editor' },
  { label: 'Viewer', value: 'viewer' },
]

const skills = [
  { label: 'React', value: 'react' },
  { label: 'TypeScript', value: 'typescript' },
  { label: 'Node.js', value: 'node' },
  { label: 'SQL', value: 'sql' },
  { label: 'Go', value: 'go' },
  { label: 'Python', value: 'python' },
  { label: 'DevOps', value: 'devops' },
  { label: 'Design', value: 'design' },
]

const plans = [
  { value: 'free', label: 'Free', description: 'Up to 3 projects.' },
  { value: 'pro', label: 'Pro', description: 'Unlimited projects and priority support.' },
  { value: 'team', label: 'Team', description: 'Everything in Pro, plus shared workspaces.' },
] as const

const BIO_MAX = 200

const schema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters.'),
    email: z.email('Enter a valid email address.'),
    role: z
      .string()
      .nullable()
      .refine((v) => v !== null, 'Choose a role.'),
    birthDate: z
      .date()
      .optional()
      .refine((d) => d !== undefined, 'Pick your date of birth.')
      .refine((d) => !d || differenceInYears(new Date(), d) >= 18, 'You must be at least 18.'),
    startDate: z
      .date()
      .optional()
      .refine((d) => d !== undefined, 'Pick a start date.'),
    endDate: z.date().optional(),
    skills: z.array(z.string()).min(1, 'Pick at least one skill.').max(3, 'Pick up to 3 skills.'),
    bio: z.string().max(BIO_MAX, `Keep it under ${BIO_MAX} characters.`),
    plan: z.enum(['free', 'pro', 'team']),
    notifications: z.boolean(),
    terms: z.boolean().refine((v) => v, 'You must accept the terms.'),
  })
  // Cross-field rule: reported on endDate so the error shows under that input
  .refine((v) => !v.endDate || !v.startDate || v.endDate >= v.startDate, {
    message: 'End date must be on or after the start date.',
    path: ['endDate'],
  })

type FormValues = z.input<typeof schema>

const defaultValues: FormValues = {
  name: '',
  email: '',
  role: null,
  birthDate: undefined,
  startDate: undefined,
  endDate: undefined,
  skills: [],
  bio: '',
  plan: 'free',
  notifications: true,
  terms: false,
}

const formatDate = (date: Date | undefined) => date && format(date, 'yyyy-MM-dd')

function FormsPage() {
  const [submitted, setSubmitted] = useState<FormValues | null>(null)

  const form = useForm({
    defaultValues,
    // Validate on every change, but only show an error once the field is touched
    // (submitting touches every field)
    validators: { onChange: schema, onSubmit: schema },
    onSubmit: async ({ value }) => {
      // Stand-in for an API call
      await new Promise((resolve) => setTimeout(resolve, 600))
      setSubmitted(value)
    },
  })

  return (
    <Page title="Forms" description="Every input type, validated with TanStack Form and zod.">
      <form
        id="demo-form"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          form.handleSubmit()
        }}
      >
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Create account</CardTitle>
            <CardDescription>Fields marked invalid show their error once touched.</CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <form.Field name="name">
                {(field) => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Name</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        autoComplete="name"
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>

              <form.Field name="email">
                {(field) => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        type="email"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        autoComplete="email"
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>

              <form.Field name="role">
                {(field) => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Role</FieldLabel>
                      <Select
                        items={roles}
                        name={field.name}
                        value={field.state.value}
                        onValueChange={(v) => field.handleChange(v)}
                        onOpenChange={(open) => !open && field.handleBlur()}
                      >
                        <SelectTrigger id={field.name} aria-invalid={isInvalid}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {roles.map((role) => (
                              <SelectItem key={role.label} value={role.value}>
                                {role.label}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>

              <form.Field name="birthDate">
                {(field) => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Date of birth</FieldLabel>
                      <DatePicker
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onChange={field.handleChange}
                        onBlur={field.handleBlur}
                        disabledDays={{ after: new Date() }}
                        aria-invalid={isInvalid}
                      />
                      <FieldDescription>You must be 18 or older.</FieldDescription>
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <form.Field name="startDate">
                  {(field) => {
                    const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor={field.name}>Start date</FieldLabel>
                        <DatePicker
                          id={field.name}
                          name={field.name}
                          value={field.state.value}
                          onChange={field.handleChange}
                          onBlur={field.handleBlur}
                          aria-invalid={isInvalid}
                        />
                        {isInvalid && <FieldError errors={field.state.meta.errors} />}
                      </Field>
                    )
                  }}
                </form.Field>

                <form.Field name="endDate">
                  {(field) => {
                    const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                    return (
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor={field.name}>End date (optional)</FieldLabel>
                        <DatePicker
                          id={field.name}
                          name={field.name}
                          value={field.state.value}
                          onChange={field.handleChange}
                          onBlur={field.handleBlur}
                          aria-invalid={isInvalid}
                        />
                        {isInvalid && <FieldError errors={field.state.meta.errors} />}
                      </Field>
                    )
                  }}
                </form.Field>
              </div>

              <form.Field name="skills">
                {(field) => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Skills</FieldLabel>
                      <MultiSelect
                        id={field.name}
                        name={field.name}
                        options={skills}
                        value={field.state.value}
                        onChange={field.handleChange}
                        onBlur={field.handleBlur}
                        placeholder="Search skills…"
                        aria-invalid={isInvalid}
                      />
                      <FieldDescription>Pick 1 to 3.</FieldDescription>
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>

              <form.Field name="bio">
                {(field) => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Bio (optional)</FieldLabel>
                      <Textarea
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        rows={3}
                      />
                      <FieldDescription>
                        {field.state.value.length}/{BIO_MAX} characters
                      </FieldDescription>
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>

              <FieldSeparator />

              <form.Field name="plan">
                {(field) => (
                  <FieldSet>
                    <FieldLegend variant="label">Plan</FieldLegend>
                    <RadioGroup
                      name={field.name}
                      value={field.state.value}
                      onValueChange={(v) => field.handleChange(v as FormValues['plan'])}
                    >
                      {plans.map((plan) => (
                        <Field key={plan.value} orientation="horizontal">
                          <RadioGroupItem id={`plan-${plan.value}`} value={plan.value} />
                          <FieldContent>
                            <FieldLabel htmlFor={`plan-${plan.value}`}>{plan.label}</FieldLabel>
                            <FieldDescription>{plan.description}</FieldDescription>
                          </FieldContent>
                        </Field>
                      ))}
                    </RadioGroup>
                  </FieldSet>
                )}
              </form.Field>

              <FieldSeparator />

              <form.Field name="notifications">
                {(field) => (
                  <Field orientation="horizontal">
                    <FieldContent>
                      <FieldLabel htmlFor={field.name}>Email notifications</FieldLabel>
                      <FieldDescription>Product updates and security alerts.</FieldDescription>
                    </FieldContent>
                    <Switch
                      id={field.name}
                      name={field.name}
                      checked={field.state.value}
                      onCheckedChange={field.handleChange}
                    />
                  </Field>
                )}
              </form.Field>

              <form.Field name="terms">
                {(field) => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field orientation="horizontal" data-invalid={isInvalid}>
                      <Checkbox
                        id={field.name}
                        name={field.name}
                        checked={field.state.value}
                        onCheckedChange={(checked) => {
                          field.handleChange(checked)
                          field.handleBlur()
                        }}
                        aria-invalid={isInvalid}
                      />
                      <FieldContent>
                        <FieldLabel htmlFor={field.name}>
                          Accept the terms and conditions
                        </FieldLabel>
                        {isInvalid && <FieldError errors={field.state.meta.errors} />}
                      </FieldContent>
                    </Field>
                  )
                }}
              </form.Field>
            </FieldGroup>
          </CardContent>
          <CardFooter className="gap-2">
            <form.Subscribe selector={(s) => s.isSubmitting}>
              {(isSubmitting) => (
                <>
                  <Button type="submit" form="demo-form" disabled={isSubmitting}>
                    {isSubmitting && <Spinner data-icon="inline-start" />}
                    Create account
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isSubmitting}
                    onClick={() => {
                      form.reset()
                      setSubmitted(null)
                    }}
                  >
                    Reset
                  </Button>
                </>
              )}
            </form.Subscribe>
          </CardFooter>
        </Card>
      </form>

      {submitted && (
        <Alert className="max-w-2xl">
          <CheckCircle2Icon />
          <AlertTitle>Submitted</AlertTitle>
          <AlertDescription>
            <pre className="text-xs whitespace-pre-wrap">
              {JSON.stringify(
                {
                  ...submitted,
                  birthDate: formatDate(submitted.birthDate),
                  startDate: formatDate(submitted.startDate),
                  endDate: formatDate(submitted.endDate),
                },
                null,
                2,
              )}
            </pre>
          </AlertDescription>
        </Alert>
      )}
    </Page>
  )
}
