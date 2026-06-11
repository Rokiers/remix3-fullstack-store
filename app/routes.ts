import { del, get, post, put, route, resources } from 'remix/routes'

export const assetsBase = '/assets'

export const routes = route({
  assets: `${assetsBase}/*path`,
  uploads: '/uploads/*key',

  home: '/',
  about: '/about',

  products: {
    index: '/products',
    show: '/products/:slug',
  },

  auth: {
    login: get('/login'),
    loginAction: post('/login'),
    register: get('/register'),
    registerAction: post('/register'),
    logout: post('/logout'),
  },

  cart: route('cart', {
    index: get('/'),
    api: {
      add: post('/api/add'),
      update: put('/api/update'),
      remove: del('/api/remove'),
    },
  }),

  checkout: route('checkout', {
    index: get('/'),
    action: post('/'),
    confirmation: get('/:orderId/confirmation'),
  }),

  account: route('account', {
    index: '/',
    orders: resources('orders', {
      only: ['index', 'show'],
      param: 'orderId',
    }),
  }),

  admin: route('admin', {
    index: get('/'),
    products: resources('products', {
      param: 'productId',
      only: ['index', 'new', 'create', 'edit', 'update', 'destroy'],
    }),
  }),
})
