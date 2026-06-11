import { describe, it } from 'remix/test'
import { createTestServer } from 'remix/node-fetch-server/test'

import { createStoreRouter } from '../app/router.ts'
import { initializeDatabase } from '../app/data/setup.ts'

describe('Remix3 Store', () => {
  it('serves the home page', async () => {
    await initializeDatabase()
    let router = createStoreRouter()
    let server = createTestServer(router)

    let res = await server.fetch('/')
    if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`)
    let html = await res.text()
    if (!html.includes('Remix3 Store')) throw new Error('Home page missing title')
  })

  it('serves the products page', async () => {
    await initializeDatabase()
    let router = createStoreRouter()
    let server = createTestServer(router)

    let res = await server.fetch('/products')
    if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`)
  })

  it('serves the about page', async () => {
    await initializeDatabase()
    let router = createStoreRouter()
    let server = createTestServer(router)

    let res = await server.fetch('/about')
    if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`)
    let html = await res.text()
    if (!html.includes('About This Project')) throw new Error('About page missing content')
  })

  it('serves the login page', async () => {
    await initializeDatabase()
    let router = createStoreRouter()
    let server = createTestServer(router)

    let res = await server.fetch('/login')
    if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`)
  })

  it('returns 404 for unknown routes', async () => {
    await initializeDatabase()
    let router = createStoreRouter()
    let server = createTestServer(router)

    let res = await server.fetch('/nonexistent')
    if (res.status !== 404) throw new Error(`Expected 404, got ${res.status}`)
  })
})
