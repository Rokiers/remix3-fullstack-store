import { createController } from 'remix/router'
import { ilike, or } from 'remix/data-table'

import { products } from '../data/schema.ts'
import { routes } from '../routes.ts'
import { assetServer } from '../utils/assets.ts'
import { getCart, getCurrentUser } from '../utils/context.ts'
import { Layout } from '../ui/layout.tsx'

export default createController(routes, {
  actions: {
    async assets({ request }) {
      let response = await assetServer.fetch(request)
      return response ?? new Response('Not found', { status: 404 })
    },
    async uploads() {
      return new Response('Uploads endpoint', { status: 200 })
    },
    async home({ db, render, session }) {
      let cart = getCart(session)
      let featuredRows = await db.findMany(products, {
        orderBy: ['id', 'asc'],
      })
      return render(
        <Layout title="Remix3 Store">
          <div class="hero">
            <h1>Remix3 Store</h1>
            <p>A full-stack e-commerce demo built with Remix 3</p>
            <a href={routes.products.index.href()} class="btn">Browse Products</a>
          </div>
          <h2>Featured Products</h2>
          <div class="product-grid">
            {featuredRows.map((p) => (
              <div class="product-card" key={p.id}>
                <img src={p.cover_url || '/images/placeholder.jpg'} alt={p.title} />
                <h3><a href={routes.products.show.href({ slug: p.slug })}>{p.title}</a></h3>
                <p class="author">by {p.author}</p>
                <p class="genre">{p.genre}</p>
                <p class="price">${p.price.toFixed(2)}</p>
                {p.in_stock ? (
                  <form method="post" action={routes.cart.api.add.href()} data-cart-action={routes.cart.api.add.href()}>
                    <input type="hidden" name="productId" value={p.id} />
                    <input type="hidden" name="quantity" value="1" />
                    <button type="submit" class="btn btn-primary">Add to Cart</button>
                  </form>
                ) : (
                  <span class="out-of-stock">Out of Stock</span>
                )}
              </div>
            ))}
          </div>
        </Layout>,
        { headers: { 'Cache-Control': 'no-store' } },
      )
    },
    async about({ render }) {
      return render(
        <Layout title="About - Remix3 Store">
          <div class="about-page">
            <h1>About This Project</h1>
            <p>
              This is a full-stack e-commerce demo built with <strong>Remix 3</strong>, a
              framework-agnostic web framework that doesn't depend on React or any bundler.
            </p>
            <h2>Features Demonstrated</h2>
            <ul>
              <li><strong>Routes</strong> - Type-safe route definitions with <code>remix/routes</code></li>
              <li><strong>Middleware</strong> - Compression, sessions, auth, database injection</li>
              <li><strong>Sessions</strong> - Cookie + filesystem-backed session storage</li>
              <li><strong>Auth</strong> - Login/register with password hashing</li>
              <li><strong>Forms</strong> - Server-rendered forms with validation</li>
              <li><strong>Database</strong> - SQLite ORM with <code>remix/data-table</code></li>
              <li><strong>UI Components</strong> - JSX with <code>remix/ui</code></li>
              <li><strong>Assets</strong> - CSS + client JS compilation pipeline</li>
              <li><strong>Networking</strong> - HTTP server via <code>remix/node-fetch-server</code></li>
              <li><strong>Tests</strong> - Built-in test runner with <code>remix/test</code></li>
            </ul>
            <h2>How It Runs</h2>
            <p>
              Remix 3 uses <strong>Node.js --import loader</strong> to transform TypeScript and JSX
              at runtime. No Webpack. No Vite. The server code runs directly.
              Client-side JS and CSS are compiled by Remix's own asset pipeline.
            </p>
            <p>
              <code>node --import remix/node-tsx server.ts</code>
            </p>
          </div>
        </Layout>,
      )
    },
  },
})
