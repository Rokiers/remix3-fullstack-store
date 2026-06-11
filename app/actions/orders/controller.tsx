import { createController } from 'remix/router'
import { redirect } from 'remix/response/redirect'

import { orders, orderItems, products } from '../../data/schema.ts'
import { routes } from '../../routes.ts'
import { getCurrentUserId, getSession, setFlash } from '../../utils/context.ts'
import { Layout } from '../../ui/layout.tsx'

export default createController(routes.account, {
  actions: {
    async index({ db, render, session }) {
      let userId = getCurrentUserId()
      if (!userId) {
        setFlash(session, { error: 'Please login to view your account.' })
        return redirect(routes.auth.login.href())
      }

      let userOrders = await db.findMany(orders, {
        where: { user_id: userId },
        orderBy: ['created_at', 'desc'],
      })

      return render(
        <Layout title="My Account - Remix3 Store">
          <h1>My Account</h1>
          <h2>My Orders</h2>
          {userOrders.length === 0 ? (
            <div class="empty-state">
              <p>No orders yet.</p>
              <p><a href={routes.products.index.href()}>Start shopping</a></p>
            </div>
          ) : (
            <div>
              {userOrders.map((order) => (
                <div class="order-card" key={order.id}>
                  <div style="display:flex;justify-content:space-between;align-items:center">
                    <div>
                      <strong>Order #{order.id}</strong>
                      <p style="font-size:0.85rem;margin:0">${order.total.toFixed(2)}</p>
                    </div>
                    <div style="text-align:right">
                      <span class={`status-badge status-${order.status}`}>{order.status}</span>
                      <p style="font-size:0.8rem;margin:0;color:var(--color-text-muted)">
                        {new Date(order.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Layout>,
      )
    },
  },
})
