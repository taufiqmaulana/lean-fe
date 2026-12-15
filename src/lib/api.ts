import axios, { isAxiosError } from 'axios'
import { auth } from '@/lib/auth'
import type { DataTablePage, DataTableQuery } from '@/ui/data-table'

/**
 * Shared HTTP client. Usage: `const { data } = await api.get<User[]>('/users')`
 * Requests are relative to VITE_API_URL (default `/api`, proxied to the backend in dev).
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 30_000,
  headers: { 'Content-Type': 'application/json' },
  // The session lives in an HttpOnly cookie; this sends it when the API is on another origin
  withCredentials: true,
})

api.interceptors.response.use(undefined, (error: unknown) => {
  if (!isAxiosError(error)) return Promise.reject(error)

  // Session rejected (expired, signed out elsewhere, or removed by an admin): end it here too.
  // Route guards then send the user to /login, which says why and returns them here after.
  // Only while signed in, so a failed login attempt is not treated as a timeout.
  if (error.response?.status === 401 && auth.isAuthenticated()) {
    auth.expire()
    return Promise.reject(new Error('Your session has expired. Please sign in again.'))
  }
  if (error.response?.status === 403) {
    return Promise.reject(new Error('You do not have permission to do this.', { cause: error }))
  }

  // Surface the server's message when it sends one, e.g. { message: '...' }
  const message =
    (error.response?.data as { message?: string } | undefined)?.message ??
    (error.code === 'ECONNABORTED' ? 'The request timed out.' : error.message)
  return Promise.reject(new Error(message, { cause: error }))
})

/**
 * `fetchPage` for a DataTable over a paged endpoint: the cursor is the page index, sorting
 * is sent as `sort=name,-createdDate` and each column filter as its own query parameter.
 */
export function fetchPage<T>(path: string) {
  return async ({ cursor, pageSize, filters, sorting, signal }: DataTableQuery) => {
    const sort = sorting.map((s) => (s.desc ? `-${s.id}` : s.id)).join(',')
    const { data } = await api.get<DataTablePage<T>>(path, {
      params: { page: cursor ?? 0, size: pageSize, sort: sort || undefined, ...filters },
      signal,
    })
    return data
  }
}

/** Every row of a paged endpoint, for pickers and trees (the server caps a page at 1000). */
export async function fetchAll<T>(path: string, signal?: AbortSignal) {
  const { data } = await api.get<DataTablePage<T>>(path, { params: { size: 1000 }, signal })
  return data.rows
}
