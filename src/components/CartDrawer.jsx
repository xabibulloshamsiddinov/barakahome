import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import {
  FREE_DELIVERY_THRESHOLD,
  STANDARD_DELIVERY_FEE,
  useStore,
} from '../context/StoreContext'
import {
  REGIONS,
  formatPrice,
  getLocalizedField,
  resolveImageUrl,
} from '../data/translations'

export default function CartDrawer({ open, onClose, onNavigateAdmin }) {
  const {
    lang,
    t,
    cartItems,
    cartSubtotal,
    updateCartQuantity,
    removeFromCart,
    placeOrder,
    showToast,
  } = useStore()

  const [step, setStep] = useState('cart') // 'cart' | 'checkout' | 'success'
  const [placedOrder, setPlacedOrder] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')

  const regions = REGIONS[lang] || REGIONS.uz

  const [form, setForm] = useState({
    customerName: '',
    phone: '+998 ',
    region: '',
    address: '',
    paymentMethod: 'cash',
    notes: '',
  })

  const effectiveRegion = regions.includes(form.region)
    ? form.region
    : regions[0]

  const handleClose = useCallback(() => {
    if (step === 'success') {
      setStep('cart')
      setPlacedOrder(null)
    }
    setErrorMsg('')
    onClose()
  }, [onClose, step])

  useEffect(() => {
    if (!open) return undefined
    const handleKey = (e) => {
      if (e.key === 'Escape') handleClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, handleClose])

  if (!open) return null

  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - cartSubtotal)
  const progressPct = Math.min(
    100,
    Math.round((cartSubtotal / FREE_DELIVERY_THRESHOLD) * 100)
  )

  const isTashkent =
    effectiveRegion.toLowerCase().includes('toshkent shahri') ||
    effectiveRegion.toLowerCase().includes('ташкент') ||
    effectiveRegion.toLowerCase().includes('tashkent city')

  const estimatedDelivery =
    cartSubtotal >= FREE_DELIVERY_THRESHOLD && isTashkent
      ? 0
      : STANDARD_DELIVERY_FEE

  const handleSubmitOrder = (e) => {
    e.preventDefault()
    if (
      !form.customerName.trim() ||
      form.phone.replace(/\D/g, '').length < 9 ||
      !form.address.trim()
    ) {
      setErrorMsg(t.cart.validationError)
      return
    }
    setErrorMsg('')
    const created = placeOrder({ ...form, region: effectiveRegion })
    if (created) {
      setPlacedOrder(created)
      setStep('success')
      setForm({
        customerName: '',
        phone: '+998 ',
        region: regions[0],
        address: '',
        paymentMethod: 'cash',
        notes: '',
      })
      showToast(`${t.cart.successTitle} (${created.id})`)
    }
  }

  return (
    <div
      id="cart-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={t.cart.title}
      onClick={handleClose}
      className="fixed inset-0 z-50 flex justify-end bg-[var(--color-ink)]/50 backdrop-blur-xs"
    >
      <div
        id="cart-drawer"
        onClick={(e) => e.stopPropagation()}
        className="animate-drawer-in flex h-full w-full max-w-md flex-col bg-[var(--color-cream)] shadow-2xl"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[var(--color-stone-border)] bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => {
                  setStep('cart')
                  setErrorMsg('')
                }}
                aria-label={t.cart.backToCart}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--color-ink-muted)] hover:bg-[var(--color-sand)] hover:text-[var(--color-ink)]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <h2 className="font-display text-xl font-semibold text-[var(--color-ink)]">
              {step === 'cart'
                ? t.cart.title
                : step === 'checkout'
                  ? t.cart.checkoutTitle
                  : t.cart.successTitle}
            </h2>
          </div>

          <button
            id="cart-drawer-close"
            type="button"
            onClick={handleClose}
            aria-label="Close cart"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--color-ink-muted)] hover:bg-[var(--color-sand)] hover:text-[var(--color-ink)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* STEP 1: CART VIEW */}
        {step === 'cart' && (
          <>
            {cartItems.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-sand)] text-[var(--color-walnut)]">
                  <ShoppingBag className="h-6 w-6" />
                </div>
                <p className="font-display mt-4 text-xl font-semibold text-[var(--color-ink)]">
                  {t.cart.emptyTitle}
                </p>
                <p className="mt-1.5 text-sm text-[var(--color-ink-muted)]">
                  {t.cart.emptyDesc}
                </p>
                <button
                  type="button"
                  onClick={handleClose}
                  className="btn-primary mt-6 px-5 py-2.5 text-sm"
                >
                  {t.cart.browseCatalog}
                </button>
              </div>
            ) : (
              <>
                {/* Free delivery progress */}
                <div className="border-b border-[var(--color-stone-border)] bg-[var(--color-sand)]/60 px-5 py-3">
                  <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-ink)]">
                    <Truck className="h-4 w-4 shrink-0 text-[var(--color-walnut)]" />
                    {remainingForFree === 0 ? (
                      <span className="text-[var(--color-sage)]">
                        {t.cart.freeDeliveryUnlocked}
                      </span>
                    ) : (
                      <span>
                        {t.cart.freeDeliveryRemaining}{' '}
                        <strong className="tabular-nums">
                          {formatPrice(remainingForFree, lang)}
                        </strong>
                      </span>
                    )}
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#ded3c3]">
                    <div
                      className="h-full rounded-full bg-[var(--color-walnut)] transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                {/* Items List */}
                <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
                  {cartItems.map(({ product, quantity }) => {
                    const name = getLocalizedField(product.name, lang)
                    return (
                      <div
                        key={product.id}
                        className="flex gap-3.5 rounded-xl border border-[var(--color-stone-border)] bg-white p-3"
                      >
                        <img
                          src={resolveImageUrl(product.image)}
                          alt={name}
                          className="h-20 w-24 shrink-0 rounded-lg object-cover"
                        />
                        <div className="flex flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-semibold leading-snug text-[var(--color-ink)]">
                              {name}
                            </h3>
                            <button
                              type="button"
                              aria-label="Remove item"
                              onClick={() => removeFromCart(product.id)}
                              className="cursor-pointer rounded p-1 text-[var(--color-ink-subtle)] hover:text-[var(--color-crimson)]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <p className="mt-0.5 text-xs text-[var(--color-ink-subtle)]">
                            {product.sku}
                          </p>

                          <div className="mt-auto flex items-center justify-between pt-2">
                            <div className="flex items-center rounded-md border border-[var(--color-stone-border)]">
                              <button
                                type="button"
                                aria-label="Decrease quantity"
                                onClick={() =>
                                  updateCartQuantity(product.id, quantity - 1)
                                }
                                className="flex h-7 w-7 cursor-pointer items-center justify-center text-[var(--color-ink)] hover:bg-[var(--color-sand)]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-7 text-center text-xs font-semibold tabular-nums">
                                {quantity}
                              </span>
                              <button
                                type="button"
                                aria-label="Increase quantity"
                                disabled={quantity >= product.stock}
                                onClick={() =>
                                  updateCartQuantity(product.id, quantity + 1)
                                }
                                className="flex h-7 w-7 cursor-pointer items-center justify-center text-[var(--color-ink)] hover:bg-[var(--color-sand)] disabled:opacity-40"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <span className="text-sm font-bold text-[var(--color-ink)] tabular-nums">
                              {formatPrice(product.price * quantity, lang)}
                            </span>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Footer Summary */}
                <div className="border-t border-[var(--color-stone-border)] bg-white p-5">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between text-[var(--color-ink-muted)]">
                      <span>{t.cart.subtotal}</span>
                      <span className="font-medium text-[var(--color-ink)] tabular-nums">
                        {formatPrice(cartSubtotal, lang)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[var(--color-ink-muted)]">
                      <span>{t.cart.delivery}</span>
                      <span className="font-medium text-[var(--color-ink)] tabular-nums">
                        {remainingForFree === 0
                          ? t.cart.free
                          : formatPrice(STANDARD_DELIVERY_FEE, lang)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[var(--color-stone-border)] pt-2.5 text-base font-bold text-[var(--color-ink)]">
                      <span>{t.cart.total}</span>
                      <span className="tabular-nums">
                        {formatPrice(
                          cartSubtotal +
                            (remainingForFree === 0 ? 0 : STANDARD_DELIVERY_FEE),
                          lang
                        )}
                      </span>
                    </div>
                  </div>

                  <button
                    id="cart-proceed-checkout-btn"
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="btn-primary mt-4 w-full py-3 text-sm"
                  >
                    {t.cart.proceedCheckout}
                  </button>
                </div>
              </>
            )}
          </>
        )}

        {/* STEP 2: CHECKOUT FORM */}
        {step === 'checkout' && (
          <form
            onSubmit={handleSubmitOrder}
            className="flex flex-1 flex-col overflow-hidden"
          >
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
              {errorMsg && (
                <div className="rounded-lg border border-[#e7c4c4] bg-[#fdf2f2] px-3.5 py-2.5 text-xs font-medium text-[var(--color-crimson)]">
                  {errorMsg}
                </div>
              )}

              <div>
                <label
                  htmlFor="checkout-name"
                  className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]"
                >
                  {t.cart.customerName} *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={form.customerName}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, customerName: e.target.value }))
                  }
                  placeholder={t.cart.customerNamePlaceholder}
                  className="input-field"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]"
                >
                  {t.cart.phone} *
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  placeholder={t.cart.phonePlaceholder}
                  className="input-field tabular-nums"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-region"
                  className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]"
                >
                  {t.cart.region}
                </label>
                <select
                  id="checkout-region"
                  value={effectiveRegion}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, region: e.target.value }))
                  }
                  className="input-field"
                >
                  {regions.map((region) => (
                    <option key={region} value={region}>
                      {region}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]"
                >
                  {t.cart.address} *
                </label>
                <textarea
                  id="checkout-address"
                  rows={2}
                  required
                  value={form.address}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, address: e.target.value }))
                  }
                  placeholder={t.cart.addressPlaceholder}
                  className="input-field resize-none"
                />
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]">
                  {t.cart.paymentMethod}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {['cash', 'click', 'payme', 'installment'].map((method) => {
                    const active = form.paymentMethod === method
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({ ...prev, paymentMethod: method }))
                        }
                        className={`cursor-pointer rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                          active
                            ? 'border-[var(--color-walnut)] bg-[#f7efe6] text-[var(--color-ink)]'
                            : 'border-[var(--color-stone-border)] bg-white text-[var(--color-ink-muted)] hover:border-[#cbbba6]'
                        }`}
                      >
                        {t.cart.payments[method]}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="checkout-notes"
                  className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]"
                >
                  {t.cart.notes}
                </label>
                <input
                  id="checkout-notes"
                  type="text"
                  value={form.notes}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, notes: e.target.value }))
                  }
                  placeholder={t.cart.notesPlaceholder}
                  className="input-field"
                />
              </div>
            </div>

            <div className="border-t border-[var(--color-stone-border)] bg-white p-5">
              <div className="mb-3 flex justify-between text-sm">
                <span className="text-[var(--color-ink-muted)]">
                  {t.cart.total} ({t.cart.delivery}:{' '}
                  {estimatedDelivery === 0
                    ? t.cart.free
                    : formatPrice(estimatedDelivery, lang)}
                  )
                </span>
                <span className="font-bold text-[var(--color-ink)] tabular-nums">
                  {formatPrice(cartSubtotal + estimatedDelivery, lang)}
                </span>
              </div>
              <button
                id="checkout-confirm-btn"
                type="submit"
                className="btn-primary w-full py-3 text-sm"
              >
                {t.cart.placeOrder}
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: ORDER CONFIRMATION */}
        {step === 'success' && placedOrder && (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#e6f3ec] text-[var(--color-sage)]">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h3 className="font-display mt-4 text-2xl font-semibold text-[var(--color-ink)]">
              {t.cart.successTitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-muted)]">
              {t.cart.successDesc}
            </p>

            <div className="mt-6 w-full rounded-xl border border-[var(--color-stone-border)] bg-white p-4 text-left text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--color-ink-subtle)]">
                  {t.cart.orderNumber}
                </span>
                <span
                  id="confirmed-order-id"
                  className="font-bold text-[var(--color-walnut)] tabular-nums"
                >
                  {placedOrder.id}
                </span>
              </div>
              <div className="mt-2 flex justify-between">
                <span className="text-[var(--color-ink-subtle)]">
                  {t.cart.total}
                </span>
                <span className="font-bold text-[var(--color-ink)] tabular-nums">
                  {formatPrice(placedOrder.total, lang)}
                </span>
              </div>
            </div>

            <div className="mt-6 flex w-full flex-col gap-2.5">
              <button
                type="button"
                onClick={handleClose}
                className="btn-primary w-full py-3 text-sm"
              >
                {t.cart.continueShopping}
              </button>
              <button
                type="button"
                onClick={() => {
                  handleClose()
                  onNavigateAdmin()
                }}
                className="btn-secondary w-full py-2.5 text-xs"
              >
                {t.cart.openInAdmin}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
