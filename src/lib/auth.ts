import { queryOptions } from '@tanstack/react-query'
import { useSyncExternalStore } from 'react'
import type { Permission } from '@/lib/admin'
import { api } from '@/lib/api'

/** The signed-in user and the menu entries their roles grant (parents included). */
export type Me = {
  username: string
  name: string
  email: string | null
  position: string | null
  menu: Permission[]
}

// The session itself is an HttpOnly cookie the browser keeps; this only remembers who
// signed in, so the guard can decide without a request. The server stays the authority.
const STORAGE_KEY = 'session'

function readSession(): Me | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Me) : null
  } catch {
    return null
  }
}

let session = readSession()
/** Why the last session ended; read by the route guard to tell the user. */
let endReason: 'expired' | null = null
const listeners = new Set<() => void>()
const notify = () => {
  for (const listener of listeners) listener()
}

function setSession(next: Me | null, reason: typeof endReason = null) {
  session = next
  endReason = reason
  try {
    if (next) localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Storage unavailable; the session lasts until the tab closes
  }
  notify()
}

// Keep tabs in sync: logging out in one tab logs out the others
window.addEventListener('storage', (event) => {
  if (event.key !== STORAGE_KEY) return
  session = readSession()
  notify()
})

/** Session store. Passed to the router context so route guards can read it. */
export const auth = {
  get user() {
    return session
  },
  /** True when the last session was ended by the server (401), not by the user. */
  get expired() {
    return endReason === 'expired'
  },
  isAuthenticated: () => session !== null,
  /** `login` is a username or an email address. */
  async login(login: string, password: string) {
    setSession((await api.post<Me>('/auth/login', { login, password })).data)
  },
  async logout() {
    // Sign out locally even when the server can't be reached; the cookie expires on its own
    await api.post('/auth/logout').catch(() => undefined)
    setSession(null)
  },
  /** Ends the session because the server rejected it; login then says so. */
  expire: () => setSession(null, 'expired'),
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
}
export type Auth = typeof auth

/** Fresh profile and menu, so role changes show without signing in again. */
export const meQuery = queryOptions({
  queryKey: ['me'],
  queryFn: async ({ signal }) => (await api.get<Me>('/auth/me', { signal })).data,
})

/** Reactive session for components. */
export function useAuth() {
  const user = useSyncExternalStore(auth.subscribe, () => session)
  return { user }
}

/** Only allows in-app paths as a post-login target, to prevent open redirects. */
export function safeRedirect(target: unknown): string {
  return typeof target === 'string' && /^\/(?![/\\])/.test(target) ? target : '/'
}
