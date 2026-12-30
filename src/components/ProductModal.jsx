import { Check, Minus, Plus, ShoppingBag, Truck, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useStore } from '../context/StoreContext'
import {
  formatPrice,
  getLocalizedField,
  resolveImageUrl,
} from '../data/translations'

export default function ProductModal({ product, onClose }) {
  const { lang, t, addToCart, showToast } = useStore()
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    if (!product) return undefined
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [product, onClose])

  if (!product) return null

  const title = getLocalizedField(product.name, lang)
  const description = getLocalizedField(product.description, lang)
  const material = getLocalizedField(product.material, lang)
  const finish = getLocalizedField(product.finish, lang)
  const warranty = getLocalizedField(product.warranty, lang)
  const isOutOfStock = product.stock <= 0

  const handleAdd = () => {
    if (isOutOfStock) return
    addToCart(product, quantity)
    showToast(`${title} (${quantity}) — ${t.productModal.addedToast}`)
    onClose()
  }

  return (
    <div
      id="product-detail-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-ink)]/55 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-fade-up relative grid max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[var(--color-stone-border)] bg-[var(--color-cream)] shadow-2xl md:grid-cols-12"
      >
        {/* Close Button */}
        <button
          id="product-modal-close"
          type="button"
          onClick={onClose}
          aria-label={t.productModal.close}
          className="absolute right-4 top-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[var(--color-ink)] shadow-sm transition-colors hover:bg-white"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Image Panel */}
        <div className="bg-[var(--color-sand)] md:col-span-6">
          <img
            src={resolveImageUrl(product.image)}
            alt={title}
            className="h-full min-h-[260px] w-full object-cover"
          />
        </div>

        {/* Details Panel */}
        <div className="flex flex-col p-6 sm:p-8 md:col-span-6">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-md bg-[var(--color-sand)] px-2.5 py-1 font-semibold text-[var(--color-walnut)]">
              {t.categories[product.category]}
            </span>
            <span className="text-[var(--color-ink-subtle)] tabular-nums">
              {t.productModal.sku}: {product.sku}
            </span>
          </div>

          <h2
            id="product-modal-title"
            className="font-display mt-3 text-2xl font-semibold leading-tight text-[var(--color-ink)] sm:text-3xl"
          >
            {title}
          </h2>

          {/* Price & Stock */}
          <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--color-stone-border)] pb-4">
            <div className="flex items-baseline gap-2.5">
              <span className="text-2xl font-bold text-[var(--color-ink)] tabular-nums">
                {formatPrice(product.price, lang)}
              </span>
              {product.oldPrice && product.oldPrice > product.price && (
                <span className="text-sm text-[var(--color-ink-subtle)] line-through tabular-nums">
                  {formatPrice(product.oldPrice, lang)}
                </span>
              )}
            </div>

            <span
              className={`inline-flex items-center gap-1 text-xs font-semibold ${
                isOutOfStock
                  ? 'text-[var(--color-crimson)]'
                  : 'text-[var(--color-sage)]'
              }`}
            >
              {!isOutOfStock && <Check className="h-3.5 w-3.5" />}
              {isOutOfStock
                ? t.catalog.outOfStock
                : `${t.catalog.inStock} (${product.stock})`}
            </span>
          </div>

          {/* Description */}
          <p className="mt-4 text-sm leading-relaxed text-[var(--color-ink-muted)]">
            {description}
          </p>

          {/* Specifications Table */}
          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl border border-[var(--color-stone-border)] bg-white p-4 text-xs">
            <div>
              <dt className="text-[var(--color-ink-subtle)]">
                {t.productModal.dimensions}
              </dt>
              <dd className="mt-0.5 font-semibold text-[var(--color-ink)] tabular-nums">
                {product.dimensions || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--color-ink-subtle)]">
                {t.productModal.warranty}
              </dt>
              <dd className="mt-0.5 font-semibold text-[var(--color-ink)]">
                {warranty || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--color-ink-subtle)]">
                {t.productModal.material}
              </dt>
              <dd className="mt-0.5 font-semibold text-[var(--color-ink)]">
                {material || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--color-ink-subtle)]">
                {t.productModal.finish}
              </dt>
              <dd className="mt-0.5 font-semibold text-[var(--color-ink)]">
                {finish || '—'}
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex items-center gap-2 text-xs text-[var(--color-ink-muted)]">
            <Truck className="h-4 w-4 shrink-0 text-[var(--color-walnut)]" />
            <span>{t.productModal.deliveryValue}</span>
          </div>

          {/* Quantity + CTA */}
          <div className="mt-6 flex items-center gap-3 pt-2">
            <div className="flex items-center rounded-lg border border-[var(--color-stone-border)] bg-white">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={quantity <= 1 || isOutOfStock}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-11 w-10 cursor-pointer items-center justify-center text-[var(--color-ink)] disabled:opacity-40"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center text-sm font-semibold tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={quantity >= product.stock || isOutOfStock}
                onClick={() =>
                  setQuantity((q) => Math.min(product.stock, q + 1))
                }
                className="flex h-11 w-10 cursor-pointer items-center justify-center text-[var(--color-ink)] disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              id="product-modal-add-btn"
              type="button"
              disabled={isOutOfStock}
              onClick={handleAdd}
              className="btn-primary h-11 flex-1 px-4 text-sm whitespace-nowrap"
            >
              <ShoppingBag className="h-4 w-4 shrink-0" />
              <span>
                {isOutOfStock
                  ? t.catalog.outOfStock
                  : quantity > 1
                    ? `${t.productModal.addToCart} (${quantity})`
                    : t.productModal.addToCart}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
