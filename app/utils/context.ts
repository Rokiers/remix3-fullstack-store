import { getContext } from 'remix/middleware/async-context'
import { Database } from 'remix/data-table'
import { Session } from 'remix/session'
import { getAuthUser } from '../middleware/auth.ts'

export function getDB(): Database {
  return getContext().get(Database)
}

export function getSession(): Session {
  return getContext().get(Session)
}

export function getCurrentUser() {
  return getAuthUser()
}

export function getCurrentUserId(): number | null {
  return getAuthUser()?.id ?? null
}

export function getCart(session: Session): Array<{ productId: number; quantity: number }> {
  let raw = session.get('cart')
  if (typeof raw === 'string') {
    try { return JSON.parse(raw) } catch { return [] }
  }
  if (Array.isArray(raw)) return raw
  return []
}

export function setCart(session: Session, cart: Array<{ productId: number; quantity: number }>): void {
  session.set('cart', JSON.stringify(cart))
}

export function getFlash(session: Session): Record<string, string> {
  let raw = session.get('flash')
  let flash: Record<string, string> = {}
  if (typeof raw === 'string') {
    try { flash = JSON.parse(raw) } catch {}
  }
  session.unset('flash')
  return flash
}

export function setFlash(session: Session, flash: Record<string, string>): void {
  session.set('flash', JSON.stringify(flash))
}
