import { createRouter, type MiddlewareContext } from 'remix/router'
import { asyncContext } from 'remix/middleware/async-context'
import { compression } from 'remix/middleware/compression'
import { formData } from 'remix/middleware/form-data'
import { logger } from 'remix/middleware/logger'
import { methodOverride } from 'remix/middleware/method-override'
import { session } from 'remix/middleware/session'
import { staticFiles } from 'remix/middleware/static'

import rootController from './actions/controller.tsx'
import authController from './actions/auth/controller.tsx'
import productsController from './actions/products/controller.tsx'
import cartController, { cartApiController } from './actions/cart/controller.tsx'
import checkoutController from './actions/checkout/controller.tsx'
import accountController from './actions/orders/controller.tsx'
import adminController, { adminProductsController } from './actions/admin/products/controller.tsx'
import { loadDatabase } from './middleware/database.ts'
import { loadAssetEntry } from './middleware/asset-entry.ts'
import { render } from './middleware/render.tsx'
import { sessionCookie, sessionStorage } from './middleware/session.ts'
import { routes } from './routes.ts'

type AppContext = MiddlewareContext<
  [
    ReturnType<typeof formData>,
    ReturnType<typeof session>,
    ReturnType<typeof loadDatabase>,
    ReturnType<typeof loadAssetEntry>,
    ReturnType<typeof render>,
  ]
>

declare module 'remix/router' {
  interface RouterTypes {
    context: AppContext
  }
}

export function createStoreRouter() {
  let middleware: any[] = []

  if (process.env.NODE_ENV === 'development') {
    middleware.push(logger())
  }

  middleware.push(compression())
  middleware.push(
    staticFiles('./public', {
      cacheControl: 'no-store, must-revalidate',
      etag: false,
      lastModified: false,
    }),
  )
  middleware.push(formData())
  middleware.push(methodOverride())
  middleware.push(session(sessionCookie, sessionStorage))
  middleware.push(asyncContext())
  middleware.push(loadDatabase())
  middleware.push(loadAssetEntry())
  middleware.push(render())

  let router = createRouter<AppContext>({ middleware })

  router.map(routes, rootController)
  router.map(routes.auth, authController)
  router.map(routes.products, productsController)
  router.map(routes.cart, cartController)
  router.map(routes.cart.api, cartApiController)
  router.map(routes.checkout, checkoutController)
  router.map(routes.account, accountController)
  router.map(routes.admin, adminController)
  router.map(routes.admin.products, adminProductsController)

  return router
}
