import * as fs from 'node:fs'
import * as path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'
import { createDatabase } from 'remix/data-table'
import { createSqliteDatabaseAdapter } from 'remix/data-table/sqlite'

import { products, users, orders, orderItems } from './schema.ts'

const dbDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../db')
const databaseFilePath = path.join(dbDir, 'store.sqlite')
fs.mkdirSync(dbDir, { recursive: true })

const sqlite = new DatabaseSync(databaseFilePath)
sqlite.exec('PRAGMA foreign_keys = ON')
const adapter = createSqliteDatabaseAdapter(sqlite)
export const db = createDatabase(adapter)

async function hashPassword(password: string): Promise<string> {
  let encoder = new TextEncoder()
  let data = encoder.encode(password + 'remix3-store-salt')
  let hash = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return (await hashPassword(password)) === hash
}

export function closeDatabase(): void {
  if (sqlite.isOpen) sqlite.close()
}

let initializePromise: Promise<void> | null = null

export async function initializeDatabase(): Promise<void> {
  if (!initializePromise) initializePromise = initialize()
  await initializePromise
}

async function initialize(): Promise<void> {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      genre TEXT,
      image_urls TEXT,
      cover_url TEXT,
      isbn TEXT,
      published_year INTEGER,
      in_stock INTEGER NOT NULL DEFAULT 1
    )
  `)
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      created_at INTEGER NOT NULL
    )
  `)
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY,
      user_id INTEGER NOT NULL,
      total REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      shipping_address_json TEXT,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `)
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS order_items (
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      unit_price REAL NOT NULL,
      quantity INTEGER NOT NULL,
      PRIMARY KEY (order_id, product_id),
      FOREIGN KEY (order_id) REFERENCES orders(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
    )
  `)
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      expires_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `)

  let productCount = await db.count(products)
  if (productCount === 0) {
    await db.createMany(products, [
      {
        id: 1,
        slug: 'bbq',
        title: 'Ash & Smoke',
        author: 'Rusty Char-Broil',
        description: 'The perfect gift for the BBQ enthusiast in your life! Master the art of smoking, grilling, and fire-roasting with over 100 mouthwatering recipes.',
        price: 16.99,
        genre: 'Cookbook',
        image_urls: JSON.stringify(['/images/bbq-1.jpg', '/images/bbq-2.jpg', '/images/bbq-3.jpg']),
        cover_url: '/images/bbq-1.jpg',
        isbn: '978-0525559474',
        published_year: 2020,
        in_stock: true,
      },
      {
        id: 2,
        slug: 'heavy-metal',
        title: 'Heavy Metal Guitar Riffs',
        author: 'Axe Master Krush',
        description: 'The ultimate guide to heavy metal guitar riffs! Learn the techniques, scales, and riffs that defined generations of metal music.',
        price: 27.0,
        genre: 'Music',
        image_urls: JSON.stringify(['/images/heavy-metal-1.jpg', '/images/heavy-metal-2.jpg', '/images/heavy-metal-3.jpg']),
        cover_url: '/images/heavy-metal-1.jpg',
        isbn: '978-0735211292',
        published_year: 2018,
        in_stock: true,
      },
      {
        id: 3,
        slug: 'three-ways',
        title: 'Three Ways to Change Your Life',
        author: 'Wisdom Sage',
        description: 'Life-changing strategies for modern living and personal growth. Discover the three fundamental approaches that can transform every aspect of your life.',
        price: 28.99,
        genre: 'Self-Help',
        image_urls: JSON.stringify(['/images/three-ways-1.jpg', '/images/three-ways-2.jpg']),
        cover_url: '/images/three-ways-1.jpg',
        isbn: '978-0061120084',
        published_year: 2021,
        in_stock: false,
      },
      {
        id: 4,
        slug: 'space-odyssey',
        title: 'Beyond the Stars: A Space Odyssey',
        author: 'Nova Starlight',
        description: 'Journey through the cosmos in this epic tale of exploration, survival, and the search for meaning among the stars.',
        price: 14.99,
        genre: 'Sci-Fi',
        image_urls: JSON.stringify(['/images/space-1.jpg']),
        cover_url: '/images/space-1.jpg',
        isbn: '978-0451147950',
        published_year: 2023,
        in_stock: true,
      },
      {
        id: 5,
        slug: 'code-complete',
        title: 'Code Complete: A Developer Handbook',
        author: 'Ada Bytewell',
        description: 'The comprehensive guide to software development - from clean code principles to system architecture. Essential reading for every developer.',
        price: 39.99,
        genre: 'Technology',
        image_urls: JSON.stringify(['/images/code-1.jpg', '/images/code-2.jpg']),
        cover_url: '/images/code-1.jpg',
        isbn: '978-0735619678',
        published_year: 2022,
        in_stock: true,
      },
      {
        id: 6,
        slug: 'mediterranean-kitchen',
        title: 'The Mediterranean Kitchen',
        author: 'Sofia Bellini',
        description: 'Fresh, vibrant recipes from the sun-drenched shores of the Mediterranean. 200+ recipes that celebrate simple, wholesome ingredients.',
        price: 22.5,
        genre: 'Cookbook',
        image_urls: JSON.stringify(['/images/med-1.jpg', '/images/med-2.jpg', '/images/med-3.jpg']),
        cover_url: '/images/med-1.jpg',
        isbn: '978-1984822765',
        published_year: 2019,
        in_stock: true,
      },
    ])
  }

  let userCount = await db.count(users)
  if (userCount === 0) {
    await db.createMany(users, [
      {
        id: 1,
        email: 'admin@store.com',
        password_hash: await hashPassword('admin123'),
        name: 'Admin User',
        role: 'admin',
        created_at: Date.now(),
      },
      {
        id: 2,
        email: 'customer@example.com',
        password_hash: await hashPassword('password123'),
        name: 'Jane Doe',
        role: 'customer',
        created_at: Date.now(),
      },
    ])
  }
}
