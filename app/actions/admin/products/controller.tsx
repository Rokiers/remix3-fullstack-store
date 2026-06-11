import { createController } from 'remix/router'
import { redirect } from 'remix/response/redirect'

import { products } from '../../../data/schema.ts'
import { routes } from '../../../routes.ts'
import { getCurrentUser, getSession, setFlash } from '../../../utils/context.ts'
import { Layout } from '../../../ui/layout.tsx'

export default createController(routes.admin, {
  actions: {
    async index({ render, session }) {
      let user = getCurrentUser()
      if (!user || user.role !== 'admin') {
        setFlash(session, { error: 'Admin access required.' })
        return redirect(routes.home.href())
      }

      return render(
        <Layout title="Admin - Remix3 Store">
          <div class="admin-header">
            <h1>Admin Dashboard</h1>
            <a href={routes.admin.products.index.href()} class="btn btn-primary">Manage Products</a>
          </div>
          <p>Welcome, {user.name}. Use the admin panel to manage products.</p>
        </Layout>,
      )
    },
  },
})

export const adminProductsController = createController(routes.admin.products, {
  actions: {
    async index({ db, render, session }) {
      let user = getCurrentUser()
      if (!user || user.role !== 'admin') return redirect(routes.home.href())

      let allProducts = await db.findMany(products, { orderBy: ['id', 'asc'] })

      return render(
        <Layout title="Manage Products - Admin">
          <div class="admin-header">
            <h1>Products</h1>
            <a href={routes.admin.products.new.href()} class="btn btn-primary">Add Product</a>
          </div>
          <table class="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Author</th>
                <th>Genre</th>
                <th>Price</th>
                <th>In Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {allProducts.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>{p.title}</td>
                  <td>{p.author}</td>
                  <td>{p.genre}</td>
                  <td>${p.price.toFixed(2)}</td>
                  <td>{p.in_stock ? 'Yes' : 'No'}</td>
                  <td>
                    <a href={routes.admin.products.edit.href({ productId: String(p.id) })} class="btn btn-secondary" style="padding:0.2rem 0.5rem;font-size:0.8rem">Edit</a>
                    <form method="post" action={routes.admin.products.destroy.href({ productId: String(p.id) })} style="display:inline">
                      <button type="submit" class="btn btn-danger" style="padding:0.2rem 0.5rem;font-size:0.8rem" onclick="return confirm('Delete this product?')">Delete</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Layout>,
      )
    },

    async new({ render, session }) {
      let user = getCurrentUser()
      if (!user || user.role !== 'admin') return redirect(routes.home.href())

      return render(
        <Layout title="Add Product - Admin">
          <h1>Add Product</h1>
          <form method="post" action={routes.admin.products.create.href()}>
            <div class="form-group">
              <label for="title">Title</label>
              <input type="text" id="title" name="title" required />
            </div>
            <div class="form-group">
              <label for="slug">Slug</label>
              <input type="text" id="slug" name="slug" required />
            </div>
            <div class="form-group">
              <label for="author">Author</label>
              <input type="text" id="author" name="author" required />
            </div>
            <div class="form-group">
              <label for="description">Description</label>
              <textarea id="description" name="description" />
            </div>
            <div class="form-group">
              <label for="price">Price</label>
              <input type="number" id="price" name="price" step="0.01" min="0" required />
            </div>
            <div class="form-group">
              <label for="genre">Genre</label>
              <input type="text" id="genre" name="genre" />
            </div>
            <div class="form-group">
              <label for="isbn">ISBN</label>
              <input type="text" id="isbn" name="isbn" />
            </div>
            <div class="form-group">
              <label for="published_year">Published Year</label>
              <input type="number" id="published_year" name="published_year" />
            </div>
            <div class="form-group">
              <label>
                <input type="checkbox" name="in_stock" value="1" checked /> In Stock
              </label>
            </div>
            <div class="form-actions">
              <a href={routes.admin.products.index.href()} class="btn btn-secondary">Cancel</a>
              <button type="submit" class="btn btn-primary">Create Product</button>
            </div>
          </form>
        </Layout>,
      )
    },

    async create({ db, request, session }) {
      let user = getCurrentUser()
      if (!user || user.role !== 'admin') return redirect(routes.home.href())

      let formData = await request.formData()
      let product = await db.create(products, {
        slug: formData.get('slug')?.toString() || '',
        title: formData.get('title')?.toString() || '',
        author: formData.get('author')?.toString() || '',
        description: formData.get('description')?.toString() || '',
        price: parseFloat(formData.get('price')?.toString() || '0'),
        genre: formData.get('genre')?.toString() || '',
        isbn: formData.get('isbn')?.toString() || '',
        published_year: parseInt(formData.get('published_year')?.toString() || '0', 10) || 0,
        in_stock: formData.get('in_stock') === '1',
        image_urls: '[]',
        cover_url: '/images/placeholder.jpg',
      })
      setFlash(session, { success: `Product "${product.title}" created!` })
      return redirect(routes.admin.products.index.href())
    },

    async edit({ db, params, render, session }) {
      let user = getCurrentUser()
      if (!user || user.role !== 'admin') return redirect(routes.home.href())

      let productId = parseInt(params.productId, 10)
      let product = await db.findOne(products, productId)
      if (!product) return new Response('Product not found', { status: 404 })

      return render(
        <Layout title={`Edit ${product.title} - Admin`}>
          <h1>Edit Product</h1>
          <form method="post" action={routes.admin.products.update.href({ productId: String(product.id) })}>
            <div class="form-group">
              <label for="title">Title</label>
              <input type="text" id="title" name="title" value={product.title} required />
            </div>
            <div class="form-group">
              <label for="slug">Slug</label>
              <input type="text" id="slug" name="slug" value={product.slug} required />
            </div>
            <div class="form-group">
              <label for="author">Author</label>
              <input type="text" id="author" name="author" value={product.author} required />
            </div>
            <div class="form-group">
              <label for="description">Description</label>
              <textarea id="description" name="description">{product.description}</textarea>
            </div>
            <div class="form-group">
              <label for="price">Price</label>
              <input type="number" id="price" name="price" step="0.01" min="0" value={String(product.price)} required />
            </div>
            <div class="form-group">
              <label for="genre">Genre</label>
              <input type="text" id="genre" name="genre" value={product.genre || ''} />
            </div>
            <div class="form-group">
              <label for="isbn">ISBN</label>
              <input type="text" id="isbn" name="isbn" value={product.isbn || ''} />
            </div>
            <div class="form-group">
              <label for="published_year">Published Year</label>
              <input type="number" id="published_year" name="published_year" value={String(product.published_year || '')} />
            </div>
            <div class="form-group">
              <label>
                <input type="checkbox" name="in_stock" value="1" checked={product.in_stock} /> In Stock
              </label>
            </div>
            <div class="form-actions">
              <a href={routes.admin.products.index.href()} class="btn btn-secondary">Cancel</a>
              <button type="submit" class="btn btn-primary">Update Product</button>
            </div>
          </form>
        </Layout>,
      )
    },

    async update({ db, params, request, session }) {
      let user = getCurrentUser()
      if (!user || user.role !== 'admin') return redirect(routes.home.href())

      let productId = parseInt(params.productId, 10)
      let formData = await request.formData()
      await db.update(products, productId, {
        slug: formData.get('slug')?.toString() || '',
        title: formData.get('title')?.toString() || '',
        author: formData.get('author')?.toString() || '',
        description: formData.get('description')?.toString() || '',
        price: parseFloat(formData.get('price')?.toString() || '0'),
        genre: formData.get('genre')?.toString() || '',
        isbn: formData.get('isbn')?.toString() || '',
        published_year: parseInt(formData.get('published_year')?.toString() || '0', 10) || 0,
        in_stock: formData.get('in_stock') === '1',
      })
      setFlash(session, { success: 'Product updated!' })
      return redirect(routes.admin.products.index.href())
    },

    async destroy({ db, params, session }) {
      let user = getCurrentUser()
      if (!user || user.role !== 'admin') return redirect(routes.home.href())

      let productId = parseInt(params.productId, 10)
      await db.delete(products, productId)
      setFlash(session, { success: 'Product deleted.' })
      return redirect(routes.admin.products.index.href())
    },
  },
})
