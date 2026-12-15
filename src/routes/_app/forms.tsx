import { useForm } from '@tanstack/react-form'
import { createFileRoute } from '@tanstack/react-router'
import { differenceInYears, format } from 'date-fns'
import {
  AtomIcon,
  CheckCircle2Icon,
  CloudCogIcon,
  CodeIcon,
  DatabaseIcon,
  EyeIcon,
  FileCodeIcon,
  PaletteIcon,
  PencilIcon,
  ServerIcon,
  ShieldIcon,
  TerminalIcon,
} from 'lucide-react'
import { useState } from 'react'
import { z } from 'zod'
import { Alert, AlertDescription, AlertTitle } from '@/ui/alert'
import { Button } from '@/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/ui/card'
import { FieldGroup, FieldSeparator } from '@/ui/field'
import {
  FieldCheck,
  FieldDate,
  FieldPick,
  FieldText,
  type PickOption,
  SubmitButton,
} from '@/ui/form'
import { Page } from '@/ui/page'

export const Route = createFileRoute('/_app/forms')({
  component: FormsPage,
})

const roles: PickOption[] = [
  { label: 'Admin', value: 'admin', icon: ShieldIcon },
  { label: 'Editor', value: 'editor', icon: PencilIcon },
  { label: 'Viewer', value: 'viewer', icon: EyeIcon },
]

const skills: PickOption[] = [
  { label: 'React', value: 'react', icon: AtomIcon },
  { label: 'TypeScript', value: 'typescript', icon: FileCodeIcon },
  { label: 'Node.js', value: 'node', icon: ServerIcon },
  { label: 'SQL', value: 'sql', icon: DatabaseIcon },
  { label: 'Go', value: 'go', icon: CodeIcon },
  { label: 'Python', value: 'python', icon: TerminalIcon },
  { label: 'DevOps', value: 'devops', icon: CloudCogIcon },
  { label: 'Design', value: 'design', icon: PaletteIcon },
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

  const form = useForm({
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
              <FieldText form={form} name="name" label="Name" autoComplete="name" />
              <FieldText form={form} name="email" label="Email" type="email" autoComplete="email" />
              <FieldText
                form={form}
                name="experience"
                label="Years of experience"
                type="number"
                min={0}
                max={60}
              />
              <FieldPick
                form={form}
                name="role"
                label="Role"
                options={roles}
                placeholder="Select a role"
              />
              <FieldDate
                form={form}
                name="birthDate"
                label="Date of birth"
                description="You must be 18 or older."
                disabledDays={{ after: new Date() }}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <FieldDate form={form} name="startDate" label="Start date" />
                <FieldDate form={form} name="endDate" label="End date (optional)" />
              </div>
              <FieldPick
                form={form}
                name="skills"
                label="Skills"
                type="multiselect"
                options={skills}
                placeholder="Search skills…"
                description="Pick 1 to 3."
              />
              <FieldText
                form={form}
                name="bio"
                label="Bio (optional)"
                type="textarea"
                description={
                  <form.Subscribe selector={(s) => s.values.bio.length}>
                    {(length) => `${length}/${BIO_MAX} characters`}
                  </form.Subscribe>
                }
              />

              <FieldSeparator />

              <FieldPick form={form} name="plan" label="Plan" type="radio" options={plans} />

              <FieldSeparator />

              <FieldCheck
                form={form}
                name="notifications"
                label="Email notifications"
                description="Product updates and security alerts."
                type="switch"
              />
              <FieldCheck form={form} name="terms" label="Accept the terms and conditions" />
            </FieldGroup>
          </CardContent>
          <CardFooter className="gap-2">
            <SubmitButton form={form}>Create account</SubmitButton>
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
