import { createFileRoute } from '@tanstack/react-router'
import { differenceInYears, format } from 'date-fns'
import { CheckCircle2Icon } from 'lucide-react'
import { useState } from 'react'
import { z } from 'zod'
import { Alert, AlertDescription, AlertTitle } from '@/ui/alert'
import { Button } from '@/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/ui/card'
import { FieldGroup, FieldSeparator } from '@/ui/field'
import { type PickOption, useAppForm } from '@/ui/form'
import { Page } from '@/ui/page'

export const Route = createFileRoute('/_app/forms')({
  component: FormsPage,
})

const roles: PickOption[] = [
  { label: 'Admin', value: 'admin' },
  { label: 'Editor', value: 'editor' },
  { label: 'Viewer', value: 'viewer' },
]

const skills: PickOption[] = [
  { label: 'React', value: 'react' },
  { label: 'TypeScript', value: 'typescript' },
  { label: 'Node.js', value: 'node' },
  { label: 'SQL', value: 'sql' },
  { label: 'Go', value: 'go' },
  { label: 'Python', value: 'python' },
  { label: 'DevOps', value: 'devops' },
  { label: 'Design', value: 'design' },
]

const plans: PickOption[] = [
  { value: 'free', label: 'Free', description: 'Up to 3 projects.' },
  { value: 'pro', label: 'Pro', description: 'Unlimited projects and priority support.' },
  { value: 'team', label: 'Team', description: 'Everything in Pro, plus shared workspaces.' },
]

const BIO_MAX = 200

const schema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters.'),
    email: z.email('Enter a valid email address.'),
    experience: z
      .number()
      .optional()
      .refine((n) => n !== undefined, 'Enter your years of experience.')
      .refine((n) => n === undefined || (Number.isInteger(n) && n >= 0 && n <= 60), {
        message: 'Enter a whole number from 0 to 60.',
      }),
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
    plan: z.string().nullable(),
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
  experience: undefined,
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

  const form = useAppForm({
    defaultValues,
    // Validate on every change; fields only show errors once touched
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
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          form.handleSubmit()
        }}
      >
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Create account</CardTitle>
            <CardDescription>Fields show their error once touched.</CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <form.AppField name="name">
                {(f) => <f.FieldText label="Name" autoComplete="name" />}
              </form.AppField>

              <form.AppField name="email">
                {(f) => <f.FieldText label="Email" type="email" autoComplete="email" />}
              </form.AppField>

              <form.AppField name="experience">
                {(f) => <f.FieldText label="Years of experience" type="number" min={0} max={60} />}
              </form.AppField>

              <form.AppField name="role">
                {(f) => <f.FieldPick label="Role" options={roles} placeholder="Select a role" />}
              </form.AppField>

              <form.AppField name="birthDate">
                {(f) => (
                  <f.FieldDate
                    label="Date of birth"
                    description="You must be 18 or older."
                    disabledDays={{ after: new Date() }}
                  />
                )}
              </form.AppField>

              <div className="grid gap-4 sm:grid-cols-2">
                <form.AppField name="startDate">
                  {(f) => <f.FieldDate label="Start date" />}
                </form.AppField>
                <form.AppField name="endDate">
                  {(f) => <f.FieldDate label="End date (optional)" />}
                </form.AppField>
              </div>

              <form.AppField name="skills">
                {(f) => (
                  <f.FieldPick
                    label="Skills"
                    type="multiselect"
                    options={skills}
                    placeholder="Search skills…"
                    description="Pick 1 to 3."
                  />
                )}
              </form.AppField>

              <form.AppField name="bio">
                {(f) => (
                  <f.FieldText
                    label="Bio (optional)"
                    type="textarea"
                    description={`${f.state.value.length}/${BIO_MAX} characters`}
                  />
                )}
              </form.AppField>

              <FieldSeparator />

              <form.AppField name="plan">
                {(f) => <f.FieldPick label="Plan" type="radio" options={plans} />}
              </form.AppField>

              <FieldSeparator />

              <form.AppField name="notifications">
                {(f) => (
                  <f.FieldCheck
                    label="Email notifications"
                    description="Product updates and security alerts."
                    type="switch"
                  />
                )}
              </form.AppField>

              <form.AppField name="terms">
                {(f) => <f.FieldCheck label="Accept the terms and conditions" />}
              </form.AppField>
            </FieldGroup>
          </CardContent>
          <CardFooter className="gap-2">
            <form.AppForm>
              <form.SubmitButton>Create account</form.SubmitButton>
            </form.AppForm>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                form.reset()
                setSubmitted(null)
              }}
            >
              Reset
            </Button>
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
