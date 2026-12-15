import { useMutation } from '@tanstack/react-query'
import { createFileRoute, redirect, useRouter } from '@tanstack/react-router'
import { CircleAlertIcon, ClockIcon } from 'lucide-react'
import type { FormEvent } from 'react'
import { app } from '@/lib/app'
import { auth, safeRedirect } from '@/lib/auth'
import { demoCredentials } from '@/lib/demo'
import { Alert, AlertDescription, AlertTitle } from '@/ui/alert'
import { Button } from '@/ui/button'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/ui/field'
import { Input } from '@/ui/input'
import { Spinner } from '@/ui/spinner'
import { ThemeToggle } from '@/ui/theme-toggle'

type LoginSearch = { redirect?: string; expired?: boolean }

export const Route = createFileRoute('/login')({
  validateSearch: (search: Record<string, unknown>): LoginSearch => ({
    redirect: typeof search.redirect === 'string' ? search.redirect : undefined,
    expired: search.expired === true || undefined,
  }),
  // Already signed in: skip the form
  beforeLoad: ({ context, search }) => {
    if (context.auth.isAuthenticated()) throw redirect({ href: safeRedirect(search.redirect) })
  },
  component: Login,
})

function Login() {
  const router = useRouter()
  const search = Route.useSearch()

  const login = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      auth.login(email, password),
    onSuccess: () => router.navigate({ href: safeRedirect(search.redirect), replace: true }),
  })

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    login.mutate({ email: String(form.get('email')), password: String(form.get('password')) })
  }

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      {/* Brand panel, large screens only */}
      <aside className="from-primary relative hidden flex-col justify-between overflow-hidden bg-linear-to-br to-violet-700 p-10 text-white lg:flex">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgb(255_255_255/0.18),transparent_45%),radial-gradient(circle_at_80%_90%,rgb(255_255_255/0.12),transparent_40%)]"
        />
        <div className="relative flex items-center gap-2 text-lg font-semibold">
          <div className="flex size-9 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/25 backdrop-blur">
            <app.icon className="size-5" />
          </div>
          {app.title}
        </div>
        <div className="relative flex max-w-md flex-col gap-3">
          <h2 className="text-3xl font-semibold tracking-tight text-balance">
            Everything you need to run your workspace, in one place.
          </h2>
          <p className="text-white/75">
            {app.description} for managing users, reports and settings.
          </p>
        </div>
        <p className="relative text-sm text-white/60">
          &copy; {new Date().getFullYear()} {app.title}
        </p>
      </aside>

      <main className="relative flex items-center justify-center p-6 md:p-10">
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>
        <div className="flex w-full max-w-sm flex-col gap-8">
          <div className="flex items-center gap-2 self-center font-semibold lg:hidden">
            <div className="from-primary text-primary-foreground flex size-8 items-center justify-center rounded-lg bg-linear-to-br to-violet-500">
              <app.icon className="size-4" />
            </div>
            {app.title}
          </div>

          <div className="flex flex-col gap-1.5">
            <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
            <p className="text-muted-foreground text-sm">Sign in to your account to continue.</p>
          </div>

          <form onSubmit={onSubmit}>
            <FieldGroup>
              {search.expired && !login.isError && (
                <Alert>
                  <ClockIcon />
                  <AlertTitle>Session expired</AlertTitle>
                  <AlertDescription>Please sign in again to continue.</AlertDescription>
                </Alert>
              )}
              {login.isError && (
                <Alert variant="destructive">
                  <CircleAlertIcon />
                  <AlertTitle>Sign in failed</AlertTitle>
                  <AlertDescription>{login.error.message}</AlertDescription>
                </Alert>
              )}
              <Field data-invalid={login.isError || undefined}>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  placeholder="you@example.com"
                  aria-invalid={login.isError || undefined}
                  required
                  autoFocus
                />
              </Field>
              <Field data-invalid={login.isError || undefined}>
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  aria-invalid={login.isError || undefined}
                  required
                />
              </Field>
              <Field>
                <Button type="submit" disabled={login.isPending}>
                  {login.isPending && <Spinner data-icon="inline-start" />}
                  Sign in
                </Button>
                <FieldDescription className="text-center">
                  Demo: {demoCredentials.email} / {demoCredentials.password}
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </div>
      </main>
    </div>
  )
}
