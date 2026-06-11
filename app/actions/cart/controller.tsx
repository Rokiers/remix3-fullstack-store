import { createController } from 'remix/router'
import { redirect } from 'remix/response/redirect'

import { products } from '../../data/schema.ts'
import { routes } from '../../routes.ts'
import { getCart, setCart, getSession, setFlash } from '../../utils/context.ts'
import { Layout } from '../../ui/layout.tsx'

export default createController(routes.cart, {
  actions: {
    async index({ db, render, session }) {
      let cart = getCart(session)
      let cartProducts: Array<{ product: any; quantity: number }> = []

      for (let item of cart) {
        let product = await db.findOne(products, item.productId)
        if (product) {
          cartProducts.push({ product, quantity: item.quantity })
        }
      }

      let total = cartProducts.reduce((sum, cp) => sum + cp.product.price * cp.quantity, 0)

      return render(
        <Layout title="Cart - Remix3 Store">
          <h1>Shopping Cart</h1>
          {cartProducts.length === 0 ? (
            <div class="empty-state">
              <h2>Your cart is empty</h2>
              <p><a href={routes.products.index.href()}>Browse products</a></p>
            </div>
          ) : (
            <>
              <table class="cart-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Price</th>
                    <th>Quantity</th>
                    <th>Subtotal</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {cartProducts.map(({ product, quantity }) => (
                    <tr key={product.id}>
                      <td>
                        <a href={routes.products.show.href({ slug: product.slug })}>{product.title}</a>
                      </td>
                      <td>${product.price.toFixed(2)}</td>
                      <td>
                        <form method="post" action={routes.cart.api.update.href()} style="display:inline">
                          <input type="hidden" name="productId" value={product.id} />
                          <input type="number" name="quantity" value={quantity} min="1" max="99" style="width:60px" />
                          <button type="submit" class="btn btn-secondary" style="padding:0.2rem 0.5rem;font-size:0.8rem">Update</button>
                        </form>
                      </td>
                      <td>${(product.price * quantity).toFixed(2)}</td>
                      <td>
                        <form method="post" action={routes.cart.api.remove.href()}>
                          <input type="hidden" name="productId" value={product.id} />
                          <button type="submit" class="btn btn-danger" style="padding:0.2rem 0.5rem;font-size:0.8rem">Remove</button>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div class="cart-total">Total: ${total.toFixed(2)}</div>
              <div class="form-actions" style="justify-content:flex-end">
                <a href={routes.products.index.href()} class="btn btn-secondary">Continue Shopping</a>
                <a href={routes.checkout.index.href()} class="btn btn-primary">Checkout</a>
              </div>
            </>
          )}
        </Layout>,
      )
    },
  },
})

export const cartApiController = createController(routes.cart.api, {
  actions: {
    async add({ request, session }) {
      let formData = await request.formData()
      let productId = parseInt(formData.get('productId')?.toString() || '0', 10)
      let quantity = parseInt(formData.get('quantity')?.toString() || '1', 10)

      if (!productId || quantity < 1) {
        setFlash(session, { error: 'Invalid product or quantity.' })
        return redirect(routes.products.index.href())
      }

      let cart = getCart(session)
      let existing = cart.find((c) => c.productId === productId)
      if (existing) {
        existing.quantity += quantity
      } else {
        cart.push({ productId, quantity })
      }
      setCart(session, cart)
      setFlash(session, { success: 'Added to cart!' })
      return redirect(routes.cart.index.href())
    },
    async update({ request, session }) {
      let formData = await request.formData()
      let productId = parseInt(formData.get('productId')?.toString() || '0', 10)
      let quantity = parseInt(formData.get('quantity')?.toString() || '1', 10)

      let cart = getCart(session)
      let item = cart.find((c) => c.productId === productId)
      if (item) item.quantity = quantity
      setCart(session, cart)
      return redirect(routes.cart.index.href())
    },
    async remove({ request, session }) {
      let formData = await request.formData()
      let productId = parseInt(formData.get('productId')?.toString() || '0', 10)

      let cart = getCart(session).filter((c) => c.productId !== productId)
      setCart(session, cart)
      setFlash(session, { success: 'Item removed from cart.' })
      return redirect(routes.cart.index.href())
    },
  },
})
