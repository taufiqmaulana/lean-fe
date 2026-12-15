import { CircleAlertIcon } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/ui/alert'

/** A failed save in a dialog form: shows the server's message, or nothing. */
export function SaveError({ error }: { error: Error | null }) {
  if (!error) return null
  return (
    <Alert variant="destructive">
      <CircleAlertIcon />
      <AlertTitle>Couldn&apos;t save</AlertTitle>
      <AlertDescription>{error.message}</AlertDescription>
    </Alert>
  )
}
