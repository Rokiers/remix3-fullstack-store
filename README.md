# Remix3 Store

A full-stack e-commerce demo built with **Remix 3**, showcasing every core feature of the framework. No React. No Webpack. No Vite.

## Quick Start

```bash
# Requires Node.js >= 24.3.0 (uses fnm)
fnm use 24

# Install
npm install

# Run in development
npm run dev

# Run in production
npm start
```

Open [http://localhost:44100](http://localhost:44100)

## Demo Accounts

| Role     | Email                  | Password     |
| -------- | ---------------------- | ------------ |
| Admin    | admin@store.com        | admin123     |
| Customer | customer@example.com   | password123  |

## How It Runs

```
node --import remix/node-tsx server.ts
```

Remix 3 uses Node.js's `--import` loader to transform TypeScript and JSX **at runtime**. There is no bundling step for server code. Client-side JS and CSS are compiled by Remix's own `remix/assets` pipeline.

## Project Structure

```
remix3-store/
├── app/
│   ├── actions/               # Route controllers
│   │   ├── controller.tsx      # Home, about, assets
│   │   ├── auth/controller.tsx # Login/register/logout
│   │   ├── products/controller.tsx  # Product browsing
│   │   ├── cart/controller.tsx      # Cart CRUD + API
│   │   ├── checkout/controller.tsx  # Order flow
│   │   ├── orders/controller.tsx    # Account + order history
│   │   └── admin/products/controller.tsx  # Admin CRUD
│   ├── assets/
│   │   ├── app.css             # Stylesheet
│   │   └── entry.tsx           # Client-side JS entry
│   ├── data/
│   │   ├── schema.ts           # Database tables (remix/data-table)
│   │   └── setup.ts            # DB init, migrations, seed data
│   ├── middleware/
│   │   ├── auth.ts             # Auth context helpers
│   │   ├── asset-entry.ts      # Client JS/CSS compile entry
│   │   ├── database.ts         # DB injection into request context
│   │   ├── render.tsx          # HTML renderer (SSR)
│   │   └── session.ts          # Cookie + FS session storage
│   ├── ui/
│   │   ├── document.tsx        # HTML document shell
│   │   └── layout.tsx          # Page layout + nav
│   ├── utils/
│   │   ├── assets.ts           # Asset server config
│   │   └── context.ts          # Request context helpers
│   ├── routes.ts               # Typed route definitions
│   └── router.ts               # Middleware + route composition
├── db/
│   └── migrations/
│       └── 20260611000000_create_tables.ts
├── public/                     # Static files
├── test/
│   └── routes.test.ts          # Integration tests
├── server.ts                   # HTTP entry point
├── tsconfig.json
└── package.json
```

## Features Demonstrated

| Feature         | Module                         | Description                                     |
| --------------- | ------------------------------ | ----------------------------------------------- |
| **Routes**      | `remix/routes`                 | Type-safe route map with `route()`, `get()`, `post()`, `resources()` |
| **Controllers** | `remix/router`                 | `createController` with typed actions            |
| **Middleware**  | `remix/middleware/*`           | Compression, sessions, static files, form parsing, method override, logging |
| **Sessions**    | `remix/session`                | Cookie + filesystem-backed session storage       |
| **Auth**        | Custom middleware              | Login/register with SHA-256 password hashing     |
| **Forms**       | `remix/routes`                 | Server-rendered forms with validation            |
| **Database**    | `remix/data-table`             | SQLite ORM: table definitions, relations, CRUD, validations, migrations |
| **UI**          | `remix/ui`                     | JSX components (Document, Layout, product cards) |
| **Assets**      | `remix/assets`                 | CSS + client JS compilation, fingerprinting      |
| **Networking**  | `remix/node-fetch-server`      | Node HTTP server with Fetch API handler          |
| **Testing**     | `remix/test`                   | Built-in test runner with `describe`/`it`        |
| **Responses**   | Web Fetch API                  | `new Response()`, `redirect()`, HTML streaming   |
| **Theming**     | CSS                            | Full stylesheet via asset pipeline               |

## Architecture

### Request Flow

```
HTTP Request
  → compression middleware
  → static files middleware
  → form data parsing middleware
  → method override middleware
  → session middleware
  → async context middleware
  → database injection middleware
  → asset entry middleware
  → render middleware
  → Router matches URL to controller action
  → Controller reads/writes DB, manages session
  → Controller returns Response (HTML via render(), redirect(), etc.)
```

### Route Composition

```typescript
// app/router.ts
let router = createRouter({ middleware })
router.map(routes, rootController)           // /, /about, /assets/*
router.map(routes.auth, authController)       // /login, /register, /logout
router.map(routes.products, productsController) // /products, /products/:slug
router.map(routes.cart, cartController)       // /cart
router.map(routes.cart.api, cartApiController) // /cart/api/*
router.map(routes.checkout, checkoutController) // /checkout
router.map(routes.account, accountController)   // /account
router.map(routes.admin, adminController)       // /admin
router.map(routes.admin.products, adminProductsController) // /admin/products
```

### Database

- **SQLite** via `node:sqlite` (Node.js built-in)
- Tables auto-created on startup
- Seed data includes 6 products, 2 users, sample orders
- Schema: `products`, `users`, `orders`, `order_items`, `password_reset_tokens`

## Running Tests

```bash
npm test
```

Tests cover:
- Home page rendering
- Products page
- About page content
- Login page accessibility
- 404 handling

## Why Remix 3?

- **No build step**: Server code runs directly via `node --import`
- **Zero external dependencies**: Database, sessions, auth, UI, tests—all built into `remix`
- **Framework-agnostic**: No React. Uses `remix/ui` component model
- **Web standards**: Built on Fetch API, runs in any JS runtime
- **Type-safe routes**: `routes.ts` generates typed URLs used throughout the app

## License

MIT
