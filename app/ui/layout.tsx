import type { Handle, RemixNode } from 'remix/ui'
import { Document } from './document.tsx'
import { getCurrentUser, getCart, getSession, getFlash } from '../utils/context.ts'
import { routes } from '../routes.ts'

export interface LayoutProps {
  title?: string
  children?: RemixNode
}

export function Layout(handle: Handle<LayoutProps>) {
  return () => {
    let { title = 'Remix3 Store', children } = handle.props
    let user = getCurrentUser()
    let session = getSession()
    let cart = getCart(session)
    let flash = getFlash(session)
    let cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)

    return (
      <Document title={title}>
        <header class="site-header">
          <div class="header-inner">
            <a href={routes.home.href()} class="logo">Remix3 Store</a>
            <nav class="main-nav">
              <a href={routes.products.index.href()}>Products</a>
              <a href={routes.about.href()}>About</a>
              <a href={routes.cart.index.href()}>
                Cart {cartCount > 0 && <span class="cart-badge">{cartCount}</span>}
              </a>
              {user ? (
                <>
                  <a href={routes.account.index.href()}>Account</a>
                  {user.role === 'admin' && <a href={routes.admin.index.href()}>Admin</a>}
                  <span class="user-name">{user.name}</span>
                  <form action={routes.auth.logout.href()} method="post">
                    <button type="submit">Logout</button>
                  </form>
                </>
              ) : (
                <a href={routes.auth.login.href()}>Login</a>
              )}
            </nav>
          </div>
        </header>
        {flash.success && <div class="flash flash-success">{flash.success}</div>}
        {flash.error && <div class="flash flash-error">{flash.error}</div>}
        <main class="site-main">{children}</main>
        <footer class="site-footer">
          <p>Built with <strong>Remix 3</strong> &mdash; A full-stack web framework</p>
        </footer>
      </Document>
    )
  }
}
