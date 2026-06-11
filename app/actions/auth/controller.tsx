import { createController } from 'remix/router'
import { redirect } from 'remix/response/redirect'

import { users } from '../../data/schema.ts'
import { routes } from '../../routes.ts'
import { verifyPassword } from '../../data/setup.ts'
import { Layout } from '../../ui/layout.tsx'
import { setFlash } from '../../utils/context.ts'

export default createController(routes.auth, {
  actions: {
    async login({ render, session, url }) {
      let returnTo = url.searchParams.get('returnTo') || routes.home.href()
      return render(
        <Layout title="Login - Remix3 Store">
          <div class="auth-form">
            <h1>Login</h1>
            <form method="post" action={routes.auth.loginAction.href()}>
              <input type="hidden" name="returnTo" value={returnTo} />
              <div class="form-group">
                <label for="email">Email</label>
                <input type="email" id="email" name="email" required />
              </div>
              <div class="form-group">
                <label for="password">Password</label>
                <input type="password" id="password" name="password" required />
              </div>
              <div class="form-actions">
                <button type="submit" class="btn btn-primary">Login</button>
                <a href={routes.auth.register.href()} class="btn btn-secondary">Register</a>
              </div>
            </form>
          </div>
        </Layout>,
      )
    },

    async loginAction({ session, db, request }) {
      let formData = await request.formData()
      let email = formData.get('email')?.toString().trim().toLowerCase() || ''
      let password = formData.get('password')?.toString() || ''
      let returnTo = formData.get('returnTo')?.toString() || routes.home.href()

      let user = await db.findOne(users, { where: { email } })
      if (!user || !(await verifyPassword(password, user.password_hash))) {
        setFlash(session, { error: 'Invalid email or password.' })
        return redirect(routes.auth.login.href(undefined, { returnTo }))
      }

      session.set('auth', JSON.stringify({ userId: user.id }))
      setFlash(session, { success: `Welcome back, ${user.name}!` })
      return redirect(returnTo)
    },

    async register({ render }) {
      return render(
        <Layout title="Register - Remix3 Store">
          <div class="auth-form">
            <h1>Register</h1>
            <form method="post" action={routes.auth.registerAction.href()}>
              <div class="form-group">
                <label for="name">Name</label>
                <input type="text" id="name" name="name" required />
              </div>
              <div class="form-group">
                <label for="email">Email</label>
                <input type="email" id="email" name="email" required />
              </div>
              <div class="form-group">
                <label for="password">Password</label>
                <input type="password" id="password" name="password" required minlength={6} />
              </div>
              <div class="form-actions">
                <button type="submit" class="btn btn-primary">Register</button>
                <a href={routes.auth.login.href()} class="btn btn-secondary">Login Instead</a>
              </div>
            </form>
          </div>
        </Layout>,
      )
    },

    async registerAction({ session, db, request }) {
      let formData = await request.formData()
      let name = formData.get('name')?.toString().trim() || ''
      let email = formData.get('email')?.toString().trim().toLowerCase() || ''
      let password = formData.get('password')?.toString() || ''

      if (!name || !email || password.length < 6) {
        setFlash(session, { error: 'All fields are required. Password must be at least 6 characters.' })
        return redirect(routes.auth.register.href())
      }

      let existing = await db.findOne(users, { where: { email } })
      if (existing) {
        setFlash(session, { error: 'An account with this email already exists.' })
        return redirect(routes.auth.register.href())
      }

      let encoder = new TextEncoder()
      let data = encoder.encode(password + 'remix3-store-salt')
      let hash = await crypto.subtle.digest('SHA-256', data)
      let passwordHash = Array.from(new Uint8Array(hash))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')

      let user = await db.create(users, {
        name,
        email,
        password_hash: passwordHash,
        role: 'customer',
      })

      session.set('auth', JSON.stringify({ userId: user.id }))
      setFlash(session, { success: `Welcome, ${user.name}!` })
      return redirect(routes.home.href())
    },

    async logout({ session }) {
      session.unset('auth')
      session.unset('cart')
      return redirect(routes.home.href())
    },
  },
})
