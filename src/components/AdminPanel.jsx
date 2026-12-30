import {
  ArrowLeft,
  ClipboardList,
  Lock,
  LogOut,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Star,
  Trash2,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useStore } from '../context/StoreContext'
import {
  CATEGORIES,
  LANGUAGES,
  ORDER_STATUSES,
  formatPrice,
  getLocalizedField,
  resolveImageUrl,
} from '../data/translations'
import ProductFormModal from './ProductFormModal'

const STATUS_STYLE = {
  new: 'bg-[#f6eadc] text-[#8a4d17]',
  confirmed: 'bg-[#e5eef7] text-[#21527d]',
  delivering: 'bg-[#efe8f6] text-[#5c3680]',
  completed: 'bg-[#e3f2ea] text-[#245c40]',
  cancelled: 'bg-[#f8e6e6] text-[#8f2e2e]',
}

export default function AdminPanel({ onBackToStore }) {
  const {
    lang,
    setLang,
    t,
    products,
    orders,
    addProduct,
    updateProduct,
    deleteProduct,
    updateOrderStatus,
    isAdminAuthenticated,
    loginAdmin,
    logoutAdmin,
    resetDemoData,
    showToast,
  } = useStore()

  // Login gate state
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')

  // Workspace state
  const [activeTab, setActiveTab] = useState('products')
  const [productQuery, setProductQuery] = useState('')
  const [productCategory, setProductCategory] = useState('all')
  const [orderStatusFilter, setOrderStatusFilter] = useState('all')

  const [formOpen, setFormOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)

  const handleLogin = (e) => {
    e.preventDefault()
    const ok = loginAdmin(username, password)
    if (!ok) {
      setLoginError(t.admin.invalidCredentials)
    } else {
      setLoginError('')
      setUsername('')
      setPassword('')
    }
  }

  const metrics = useMemo(() => {
    const lowStock = products.filter((p) => p.stock <= 3).length
    const activeOrders = orders.filter(
      (o) => !['completed', 'cancelled'].includes(o.status)
    ).length
    const revenue = orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + (Number(o.total) || 0), 0)

    return {
      totalProducts: products.length,
      lowStock,
      activeOrders,
      revenue,
    }
  }, [products, orders])

  const filteredProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase()
    return products.filter((p) => {
      if (productCategory !== 'all' && p.category !== productCategory) {
        return false
      }
      if (!q) return true
      return [p.sku, p.name?.uz, p.name?.ru, p.name?.en]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q)
    })
  }, [products, productQuery, productCategory])

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'all') return orders
    return orders.filter((o) => o.status === orderStatusFilter)
  }, [orders, orderStatusFilter])

  const handleSaveProduct = (payload) => {
    if (editingProduct) {
      updateProduct(editingProduct.id, payload)
      showToast(t.admin.productUpdatedToast)
    } else {
      addProduct(payload)
      showToast(t.admin.productAddedToast)
    }
    setFormOpen(false)
    setEditingProduct(null)
  }

  const handleDeleteProduct = (product) => {
    if (window.confirm(t.admin.deleteProductConfirm)) {
      deleteProduct(product.id)
      showToast(t.admin.productDeletedToast)
    }
  }

  const handleResetDemo = () => {
    if (window.confirm(t.admin.resetConfirm)) {
      resetDemoData()
      showToast(t.admin.resetToast)
    }
  }

  // LOGIN SCREEN
  if (!isAdminAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col bg-[var(--color-cream)]">
        <header className="border-b border-[var(--color-stone-border)] bg-white px-4 py-4 sm:px-6">
          <div className="mx-auto flex max-w-6xl items-center justify-between">
            <button
              id="admin-back-store-btn"
              type="button"
              onClick={onBackToStore}
              className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[var(--color-ink)] hover:text-[var(--color-walnut)]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{t.nav.storefront}</span>
            </button>

            <div className="flex items-center rounded-lg border border-[var(--color-stone-border)] bg-[var(--color-cream)] p-0.5">
              {LANGUAGES.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLang(item.code)}
                  className={`cursor-pointer rounded-md px-2 py-1 text-xs font-semibold ${
                    lang === item.code
                      ? 'bg-[var(--color-ink)] text-white'
                      : 'text-[var(--color-ink-muted)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center px-4 py-12">
          <div className="surface-card w-full max-w-md rounded-2xl p-7 sm:p-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-ink)] text-[var(--color-cream)]">
              <Lock className="h-5 w-5" />
            </div>

            <h1 className="font-display mt-5 text-2xl font-semibold text-[var(--color-ink)]">
              {t.admin.loginTitle}
            </h1>
            <p className="mt-1.5 text-sm text-[var(--color-ink-muted)]">
              {t.admin.loginSubtitle}
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              {loginError && (
                <div className="rounded-lg border border-[#e7c4c4] bg-[#fdf2f2] px-3.5 py-2.5 text-xs font-medium text-[var(--color-crimson)]">
                  {loginError}
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-username"
                  className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]"
                >
                  {t.admin.username}
                </label>
                <input
                  id="admin-username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  className="input-field"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]"
                >
                  {t.admin.password}
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-field"
                />
              </div>

              <button
                id="admin-login-submit"
                type="submit"
                className="btn-primary w-full py-3 text-sm"
              >
                {t.admin.loginButton}
              </button>
            </form>

            {/* Demo credential helper */}
            <div className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-[var(--color-stone-border)] bg-[var(--color-sand)]/60 px-4 py-3 text-xs">
              <div>
                <div className="font-medium text-[var(--color-ink-muted)]">
                  {t.admin.demoHint}
                </div>
                <div className="mt-0.5 font-mono font-semibold text-[var(--color-ink)]">
                  admin / baraka2026
                </div>
              </div>
              <button
                id="admin-fill-demo-btn"
                type="button"
                onClick={() => {
                  setUsername('admin')
                  setPassword('baraka2026')
                  setLoginError('')
                }}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                {t.admin.fillDemo}
              </button>
            </div>
          </div>
        </main>
      </div>
    )
  }

  // AUTHENTICATED ADMIN WORKSPACE
  return (
    <div className="min-h-screen bg-[var(--color-cream)]">
      {/* Admin Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--color-stone-border)] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              id="admin-return-store-btn"
              type="button"
              onClick={onBackToStore}
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.nav.storefront}</span>
            </button>
            <div className="h-5 w-px bg-[var(--color-stone-border)]" />
            <h1 className="font-display text-lg font-semibold text-[var(--color-ink)] sm:text-xl">
              Baraka <span className="text-[var(--color-walnut)]">Admin</span>
            </h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language switcher */}
            <div className="flex items-center rounded-lg border border-[var(--color-stone-border)] bg-[var(--color-cream)] p-0.5">
              {LANGUAGES.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLang(item.code)}
                  className={`cursor-pointer rounded-md px-2 py-1 text-xs font-semibold ${
                    lang === item.code
                      ? 'bg-[var(--color-ink)] text-white'
                      : 'text-[var(--color-ink-muted)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleResetDemo}
              title={t.admin.resetDemo}
              className="btn-secondary px-2.5 py-1.5 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{t.admin.resetDemo}</span>
            </button>

            <button
              id="admin-logout-btn"
              type="button"
              onClick={logoutAdmin}
              className="btn-secondary px-2.5 py-1.5 text-xs text-[var(--color-crimson)]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.admin.logout}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Metrics Strip */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="surface-card rounded-xl p-5">
            <div className="text-xs font-medium text-[var(--color-ink-subtle)]">
              {t.admin.stats.totalProducts}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--color-ink)] tabular-nums">
              {metrics.totalProducts}
            </div>
          </div>

          <div className="surface-card rounded-xl p-5">
            <div className="text-xs font-medium text-[var(--color-ink-subtle)]">
              {t.admin.stats.lowStock}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--color-amber-warn)] tabular-nums">
              {metrics.lowStock}
            </div>
          </div>

          <div className="surface-card rounded-xl p-5">
            <div className="text-xs font-medium text-[var(--color-ink-subtle)]">
              {t.admin.stats.activeOrders}
            </div>
            <div className="mt-2 text-2xl font-bold text-[var(--color-walnut)] tabular-nums">
              {metrics.activeOrders}
            </div>
          </div>

          <div className="surface-card rounded-xl p-5">
            <div className="text-xs font-medium text-[var(--color-ink-subtle)]">
              {t.admin.stats.revenue}
            </div>
            <div className="mt-2 text-xl font-bold text-[var(--color-sage)] tabular-nums sm:text-2xl">
              {formatPrice(metrics.revenue, lang)}
            </div>
          </div>
        </div>

        {/* Workspace Tabs */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-stone-border)] pb-4">
          <div className="flex items-center gap-2">
            <button
              id="admin-tab-products"
              type="button"
              onClick={() => setActiveTab('products')}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                activeTab === 'products'
                  ? 'bg-[var(--color-ink)] text-white'
                  : 'bg-white text-[var(--color-ink-muted)] hover:bg-[var(--color-sand)]'
              }`}
            >
              <Package className="h-4 w-4" />
              <span>
                {t.admin.tabs.products} ({products.length})
              </span>
            </button>

            <button
              id="admin-tab-orders"
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                activeTab === 'orders'
                  ? 'bg-[var(--color-ink)] text-white'
                  : 'bg-white text-[var(--color-ink-muted)] hover:bg-[var(--color-sand)]'
              }`}
            >
              <ClipboardList className="h-4 w-4" />
              <span>
                {t.admin.tabs.orders} ({orders.length})
              </span>
            </button>
          </div>

          {activeTab === 'products' && (
            <button
              id="admin-add-product-btn"
              type="button"
              onClick={() => {
                setEditingProduct(null)
                setFormOpen(true)
              }}
              className="btn-primary px-4 py-2.5 text-sm"
            >
              <Plus className="h-4 w-4" />
              <span>{t.admin.addProduct}</span>
            </button>
          )}
        </div>

        {/* PRODUCTS TAB */}
        {activeTab === 'products' && (
          <div className="mt-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-subtle)]" />
                <input
                  id="admin-product-search"
                  type="text"
                  value={productQuery}
                  onChange={(e) => setProductQuery(e.target.value)}
                  placeholder={t.admin.searchProducts}
                  className="input-field pl-10"
                />
              </div>

              <select
                value={productCategory}
                onChange={(e) => setProductCategory(e.target.value)}
                className="input-field sm:!w-52"
              >
                <option value="all">{t.admin.allCategories}</option>
                {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {t.categories[cat.id]}
                  </option>
                ))}
              </select>
            </div>

            <div className="surface-card mt-5 overflow-hidden rounded-xl">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--color-stone-border)] bg-[var(--color-sand)]/60 text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]">
                      <th className="px-4 py-3.5">{t.admin.table.product}</th>
                      <th className="px-4 py-3.5">{t.admin.table.category}</th>
                      <th className="px-4 py-3.5">{t.admin.table.price}</th>
                      <th className="px-4 py-3.5">{t.admin.table.stock}</th>
                      <th className="px-4 py-3.5 text-center">
                        {t.admin.table.featured}
                      </th>
                      <th className="px-4 py-3.5 text-right">
                        {t.admin.table.actions}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-stone-border)] bg-white">
                    {filteredProducts.map((product) => {
                      const name = getLocalizedField(product.name, lang)
                      return (
                        <tr
                          key={product.id}
                          className="transition-colors hover:bg-[var(--color-cream)]/60"
                        >
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-3">
                              <img
                                src={resolveImageUrl(product.image)}
                                alt={name}
                                className="h-12 w-16 shrink-0 rounded-lg border border-[var(--color-stone-border)] object-cover"
                              />
                              <div>
                                <div className="font-semibold text-[var(--color-ink)]">
                                  {name}
                                </div>
                                <div className="text-xs text-[var(--color-ink-subtle)] tabular-nums">
                                  {product.sku}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-3.5 text-xs font-medium text-[var(--color-ink-muted)]">
                            {t.categories[product.category]}
                          </td>

                          <td className="px-4 py-3.5 tabular-nums">
                            <div className="font-semibold text-[var(--color-ink)]">
                              {formatPrice(product.price, lang)}
                            </div>
                            {product.oldPrice && (
                              <div className="text-xs text-[var(--color-ink-subtle)] line-through">
                                {formatPrice(product.oldPrice, lang)}
                              </div>
                            )}
                          </td>

                          <td className="px-4 py-3.5">
                            <span
                              className={`inline-flex rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums ${
                                product.stock <= 0
                                  ? 'bg-[#f8e6e6] text-[var(--color-crimson)]'
                                  : product.stock <= 3
                                    ? 'bg-[#f6eadc] text-[var(--color-amber-warn)]'
                                    : 'bg-[#e3f2ea] text-[var(--color-sage)]'
                              }`}
                            >
                              {product.stock}
                            </span>
                          </td>

                          <td className="px-4 py-3.5 text-center">
                            <button
                              type="button"
                              aria-label="Toggle featured"
                              onClick={() =>
                                updateProduct(product.id, {
                                  featured: !product.featured,
                                })
                              }
                              className={`inline-flex cursor-pointer rounded-md p-1.5 transition-colors ${
                                product.featured
                                  ? 'text-[var(--color-brass)]'
                                  : 'text-[#d2c8ba] hover:text-[var(--color-ink-muted)]'
                              }`}
                            >
                              <Star
                                className="h-4 w-4"
                                fill={product.featured ? 'currentColor' : 'none'}
                              />
                            </button>
                          </td>

                          <td className="px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingProduct(product)
                                  setFormOpen(true)
                                }}
                                aria-label={t.admin.edit}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--color-stone-border)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-ink)] hover:bg-[var(--color-sand)]"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                                <span>{t.admin.edit}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(product)}
                                aria-label={t.admin.delete}
                                className="inline-flex cursor-pointer items-center rounded-lg border border-[#ebd3d3] p-1.5 text-[var(--color-crimson)] hover:bg-[#fdf2f2]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ORDERS TAB */}
        {activeTab === 'orders' && (
          <div className="mt-6">
            {/* Status Filter Pills */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setOrderStatusFilter('all')}
                className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
                  orderStatusFilter === 'all'
                    ? 'bg-[var(--color-ink)] text-white'
                    : 'bg-white text-[var(--color-ink-muted)] hover:bg-[var(--color-sand)]'
                }`}
              >
                {t.admin.allStatuses} ({orders.length})
              </button>
              {ORDER_STATUSES.map((status) => {
                const count = orders.filter((o) => o.status === status).length
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setOrderStatusFilter(status)}
                    className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
                      orderStatusFilter === status
                        ? 'bg-[var(--color-ink)] text-white'
                        : 'bg-white text-[var(--color-ink-muted)] hover:bg-[var(--color-sand)]'
                    }`}
                  >
                    {t.admin.statuses[status]} ({count})
                  </button>
                )
              })}
            </div>

            {/* Orders List */}
            {filteredOrders.length === 0 ? (
              <div className="surface-card mt-6 rounded-xl p-12 text-center text-sm text-[var(--color-ink-muted)]">
                {t.admin.ordersEmpty}
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    id={`admin-order-${order.id}`}
                    className="surface-card rounded-xl p-5"
                  >
                    <div className="flex flex-col justify-between gap-4 border-b border-[var(--color-stone-border)] pb-4 sm:flex-row sm:items-center">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-mono text-sm font-bold text-[var(--color-ink)]">
                            {order.id}
                          </span>
                          <span
                            className={`rounded-md px-2.5 py-0.5 text-xs font-semibold ${
                              STATUS_STYLE[order.status] || STATUS_STYLE.new
                            }`}
                          >
                            {t.admin.statuses[order.status] || order.status}
                          </span>
                          <span className="text-xs text-[var(--color-ink-subtle)] tabular-nums">
                            {new Date(order.createdAt).toLocaleString()}
                          </span>
                        </div>

                        <div className="mt-2 text-sm font-semibold text-[var(--color-ink)]">
                          {order.customerName} ·{' '}
                          <span className="font-normal text-[var(--color-walnut)] tabular-nums">
                            {order.phone}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
                          {order.region} — {order.address}
                        </div>
                        {order.notes && (
                          <div className="mt-1.5 text-xs italic text-[var(--color-ink-subtle)]">
                            “{order.notes}”
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col items-start gap-2 sm:items-end">
                        <div className="text-lg font-bold text-[var(--color-ink)] tabular-nums">
                          {formatPrice(order.total, lang)}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-[var(--color-ink-subtle)]">
                            {t.cart.payments[order.paymentMethod] ||
                              order.paymentMethod}
                          </span>
                          <select
                            aria-label="Update order status"
                            value={order.status}
                            onChange={(e) => {
                              updateOrderStatus(order.id, e.target.value)
                              showToast(t.admin.orderUpdatedToast)
                            }}
                            className="input-field !w-auto py-1.5 text-xs font-semibold"
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {t.admin.statuses[st]}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Order items */}
                    <div className="mt-3.5">
                      <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-subtle)]">
                        {t.admin.orderItems}
                      </div>
                      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                        {order.items.map((item, idx) => (
                          <div
                            key={`${order.id}-${item.productId}-${idx}`}
                            className="flex items-center gap-3 rounded-lg bg-[var(--color-cream)] p-2.5 text-xs"
                          >
                            <img
                              src={resolveImageUrl(item.image)}
                              alt={getLocalizedField(item.name, lang)}
                              className="h-10 w-12 shrink-0 rounded object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="truncate font-semibold text-[var(--color-ink)]">
                                {getLocalizedField(item.name, lang)}
                              </div>
                              <div className="text-[var(--color-ink-muted)] tabular-nums">
                                {item.quantity} × {formatPrice(item.price, lang)}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {formOpen && (
        <ProductFormModal
          key={editingProduct?.id || 'new'}
          product={editingProduct}
          onClose={() => {
            setFormOpen(false)
            setEditingProduct(null)
          }}
          onSave={handleSaveProduct}
        />
      )}
    </div>
  )
}
