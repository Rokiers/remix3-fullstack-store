import { createController } from 'remix/router'

import { products } from '../../data/schema.ts'
import { routes } from '../../routes.ts'
import { getCart, getSession } from '../../utils/context.ts'
import { Layout } from '../../ui/layout.tsx'

export default createController(routes.products, {
  actions: {
    async index({ db, render, session }) {
      let allProducts = await db.findMany(products, { orderBy: ['id', 'asc'] })
      let cart = getCart(session)
      let cartProductIds = new Set(cart.map((c) => c.productId))

      return render(
        <Layout title="Products - Remix3 Store">
          <h1>All Products</h1>
          <div class="product-grid">
            {allProducts.map((p) => (
              <div class="product-card" key={p.id}>
                <img src={p.cover_url || '/images/placeholder.jpg'} alt={p.title} />
                <h3><a href={routes.products.show.href({ slug: p.slug })}>{p.title}</a></h3>
                <p class="author">by {p.author}</p>
                <p class="genre">{p.genre}</p>
                <p class="price">${p.price.toFixed(2)}</p>
                {p.in_stock ? (
                  <form method="post" action={routes.cart.api.add.href()}>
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
      )
    },
    async show({ db, render, params, session }) {
      let product = await db.findOne(products, { where: { slug: params.slug } })
      if (!product) {
        return new Response('Product not found', { status: 404 })
      }
      let cart = getCart(session)
      let cartItem = cart.find((c) => c.productId === product.id)

      let images: string[] = []
      try { images = JSON.parse(product.image_urls || '[]') } catch {}

      return render(
        <Layout title={`${product.title} - Remix3 Store`}>
          <div class="product-detail">
            <div>
              <img src={product.cover_url || '/images/placeholder.jpg'} alt={product.title} />
              {images.length > 1 && (
                <div style="display:flex;gap:0.5rem;margin-top:0.75rem">
                  {images.map((img, i) => (
                    <img key={i} src={img} alt="" style="width:80px;height:80px;object-fit:cover;border-radius:4px" />
                  ))}
                </div>
              )}
            </div>
            <div class="info">
              <h1>{product.title}</h1>
              <p class="meta">by {product.author} &middot; {product.genre} &middot; ISBN: {product.isbn}</p>
              <p class="price">${product.price.toFixed(2)}</p>
              <p>{product.description}</p>
              {product.in_stock ? (
                <form method="post" action={routes.cart.api.add.href()}>
                  <input type="hidden" name="productId" value={product.id} />
                  <div class="form-group">
                    <label for="quantity">Quantity</label>
                    <input type="number" id="quantity" name="quantity" value={cartItem ? cartItem.quantity : 1} min="1" style="width:80px" />
                  </div>
                  <button type="submit" class="btn btn-primary">{cartItem ? 'Update Cart' : 'Add to Cart'}</button>
                </form>
              ) : (
                <span class="out-of-stock">Currently Out of Stock</span>
              )}
              <p style="margin-top:1rem">
                <a href={routes.products.index.href()}>&larr; Back to Products</a>
              </p>
            </div>
          </div>
        </Layout>,
      )
    },
  },
})
