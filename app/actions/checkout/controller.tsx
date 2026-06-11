import { createController } from 'remix/router'
import { redirect } from 'remix/response/redirect'

import { products, orders, orderItems } from '../../data/schema.ts'
import { routes } from '../../routes.ts'
import { getCart, setCart, getSession, setFlash, getCurrentUserId } from '../../utils/context.ts'
import { Layout } from '../../ui/layout.tsx'

export default createController(routes.checkout, {
  actions: {
    async index({ db, render, session }) {
      let userId = getCurrentUserId()
      if (!userId) {
        setFlash(session, { error: 'Please login to checkout.' })
        return redirect(routes.auth.login.href(undefined, { returnTo: routes.checkout.index.href() }))
      }

      let cart = getCart(session)
      if (cart.length === 0) {
        setFlash(session, { error: 'Your cart is empty.' })
        return redirect(routes.cart.index.href())
      }

      let cartProducts: Array<{ product: any; quantity: number }> = []
      for (let item of cart) {
        let product = await db.findOne(products, item.productId)
        if (product) cartProducts.push({ product, quantity: item.quantity })
      }

      let total = cartProducts.reduce((sum, cp) => sum + cp.product.price * cp.quantity, 0)

      return render(
        <Layout title="Checkout - Remix3 Store">
          <div class="checkout-page">
            <h1>Checkout</h1>
            <div class="cart-summary">
              <h2>Order Summary</h2>
              {cartProducts.map(({ product, quantity }) => (
                <p key={product.id}>
                  {product.title} x {quantity} = ${(product.price * quantity).toFixed(2)}
                </p>
              ))}
              <p style="font-weight:700;font-size:1.15rem;margin-top:0.75rem">
                Total: ${total.toFixed(2)}
              </p>
            </div>
            <form method="post" action={routes.checkout.action.href()}>
              <h3>Shipping Address</h3>
              <div class="form-group">
                <label for="street">Street</label>
                <input type="text" id="street" name="street" required />
              </div>
              <div class="form-group">
                <label for="city">City</label>
                <input type="text" id="city" name="city" required />
              </div>
              <div class="form-group">
                <label for="state">State</label>
                <input type="text" id="state" name="state" required />
              </div>
              <div class="form-group">
                <label for="zip">ZIP Code</label>
                <input type="text" id="zip" name="zip" required />
              </div>
              <div class="form-actions">
                <a href={routes.cart.index.href()} class="btn btn-secondary">Back to Cart</a>
                <button type="submit" class="btn btn-success">Place Order</button>
              </div>
            </form>
          </div>
        </Layout>,
      )
    },

    async action({ db, request, session }) {
      let userId = getCurrentUserId()
      if (!userId) {
        return redirect(routes.auth.login.href())
      }

      let cart = getCart(session)
      if (cart.length === 0) {
        return redirect(routes.cart.index.href())
      }

      let formData = await request.formData()
      let street = formData.get('street')?.toString().trim() || ''
      let city = formData.get('city')?.toString().trim() || ''
      let state = formData.get('state')?.toString().trim() || ''
      let zip = formData.get('zip')?.toString().trim() || ''

      if (!street || !city || !state || !zip) {
        setFlash(session, { error: 'All address fields are required.' })
        return redirect(routes.checkout.index.href())
      }

      let total = 0
      let items: Array<{ productId: number; title: string; unitPrice: number; quantity: number }> = []

      for (let item of cart) {
        let product = await db.findOne(products, item.productId)
        if (product) {
          total += product.price * item.quantity
          items.push({
            productId: product.id,
            title: product.title,
            unitPrice: product.price,
            quantity: item.quantity,
          })
        }
      }

      let shippingAddress = JSON.stringify({ street, city, state, zip })
      let order = await db.create(orders, {
        user_id: userId,
        total,
        status: 'pending',
        shipping_address_json: shippingAddress,
      })

      for (let item of items) {
        await db.create(orderItems, {
          order_id: order.id,
          product_id: item.productId,
          title: item.title,
          unit_price: item.unitPrice,
          quantity: item.quantity,
        })
      }

      setCart(session, [])
      setFlash(session, { success: 'Order placed successfully!' })
      return redirect(routes.checkout.confirmation.href({ orderId: String(order.id) }))
    },

    async confirmation({ db, params, render, session }) {
      let userId = getCurrentUserId()
      let orderId = parseInt(params.orderId, 10)
      let order = await db.findOne(orders, orderId)

      if (!order || order.user_id !== userId) {
        return new Response('Order not found', { status: 404 })
      }

      return render(
        <Layout title="Order Confirmation - Remix3 Store">
          <div style="text-align:center;padding:3rem 1rem">
            <h1>Order Confirmed!</h1>
            <p>Thank you for your order.</p>
            <p>Order #{order.id} has been placed and is being processed.</p>
            <p style="margin-top:1.5rem">
              <a href={routes.home.href()} class="btn btn-primary">Back to Home</a>
            </p>
          </div>
        </Layout>,
      )
    },
  },
})
