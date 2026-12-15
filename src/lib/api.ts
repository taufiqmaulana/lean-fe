import axios, { isAxiosError } from 'axios'
import { auth } from '@/lib/auth'

/**
 * Shared HTTP client. Usage: `const { data } = await api.get<User[]>('/users')`
 * Set VITE_API_URL per environment; requests are relative to it.
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '',
  timeout: 30_000,
  headers: { 'Content-Type': 'application/json' },
})

// Attach the session token to every request
api.interceptors.request.use((config) => {
  if (auth.token) config.headers.Authorization = `Bearer ${auth.token}`
  return config
})

api.interceptors.response.use(undefined, (error: unknown) => {
  if (!isAxiosError(error)) return Promise.reject(error)

  // Token rejected: end the session as expired. Route guards then send the user
  // to /login, which shows a notice and returns them here after signing in.
  // Only when a token was sent, so a failed login attempt is not treated as a timeout.
  if (error.response?.status === 401 && error.config?.headers.Authorization) {
    auth.expire()
    return Promise.reject(new Error('Your session has expired. Please sign in again.'))
  }

  // Surface the server's message when it sends one, e.g. { message: '...' }
  const message =
    (error.response?.data as { message?: string } | undefined)?.message ??
    (error.code === 'ECONNABORTED' ? 'The request timed out.' : error.message)
  return Promise.reject(new Error(message, { cause: error }))
})
