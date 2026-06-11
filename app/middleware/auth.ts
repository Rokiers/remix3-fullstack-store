import { createContextKey } from 'remix/router'
import { getContext } from 'remix/middleware/async-context'

import type { User } from '../data/schema.ts'

const authUserKey = createContextKey<User | null>()

export function setAuthUser(context: any, user: User | null): void {
  context.set(authUserKey, user)
}

export function getAuthUser(): User | null {
  return getContext().get(authUserKey) ?? null
}

export function requireAuth(): User {
  let user = getAuthUser()
  if (!user) throw new Error('Authentication required')
  return user
}

export { authUserKey }
