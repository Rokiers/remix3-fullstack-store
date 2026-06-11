import * as fs from 'node:fs'
import * as path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createCookie } from 'remix/cookie'
import { createFsSessionStorage } from 'remix/session-storage/fs'

const rootPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const sessionDir = path.join(rootPath, 'tmp', 'sessions')
fs.mkdirSync(sessionDir, { recursive: true })

export const sessionCookie = createCookie('session', {
  secrets: ['remix3-store-secret-key-2026'],
  httpOnly: true,
  sameSite: 'Lax',
  maxAge: 2592000,
  path: '/',
})

export const sessionStorage = createFsSessionStorage(sessionDir)
