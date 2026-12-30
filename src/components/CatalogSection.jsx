import { Eye, Search, ShoppingBag, SlidersHorizontal, X } from 'lucide-react'
import { useMemo } from 'react'
import { useStore } from '../context/StoreContext'
import {
  CATEGORIES,
  formatPrice,
  getLocalizedField,
  resolveImageUrl,
} from '../data/translations'

export default function CatalogSection({
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  inStockOnly,
  onInStockChange,
  onSelectProduct,
}) {
  const { products, lang, t, addToCart, showToast } = useStore()

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()

    const list = products.filter((product) => {
      if (selectedCategory !== 'all' && product.category !== selectedCategory) {
        return false
      }
      if (inStockOnly && product.stock <= 0) {
        return false
      }
      if (q) {
        const haystack = [
          product.sku,
          product.name?.uz,
          product.name?.ru,
          product.name?.en,
          product.description?.uz,
          product.description?.ru,
          product.description?.en,
          product.material?.uz,
          product.material?.ru,
          product.material?.en,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price
      if (sortBy === 'price-desc') return b.price - a.price
      if (sortBy === 'newest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      }
      // featured first
      if (Boolean(b.featured) !== Boolean(a.featured)) {
        return b.featured ? 1 : -1
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
  }, [products, selectedCategory, searchQuery, sortBy, inStockOnly])

  const hasActiveFilters =
    selectedCategory !== 'all' || searchQuery.trim() !== '' || inStockOnly

  const handleQuickAdd = (event, product) => {
    event.stopPropagation()
    if (product.stock <= 0) return
    addToCart(product, 1)
    showToast(`${getLocalizedField(product.name, lang)} — ${t.productModal.addedToast}`)
  }

  return (
    <section id="catalog" className="py-14 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
              {t.catalog.title}
            </h2>
            <p className="mt-2 text-sm text-[var(--color-ink-muted)] sm:text-base">
              {t.catalog.subtitle}
            </p>
          </div>
          <p className="text-sm font-medium text-[var(--color-ink-subtle)] tabular-nums">
            {filteredProducts.length} {t.catalog.resultsCount}
          </p>
        </div>

        {/* Search + Filter Controls */}
        <div className="mt-7 flex flex-col gap-4 rounded-xl border border-[var(--color-stone-border)] bg-white p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-subtle)]" />
              <input
                id="catalog-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={t.catalog.searchPlaceholder}
                className="input-field pl-10 pr-9"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => onSearchChange('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--color-ink-subtle)] hover:text-[var(--color-ink)] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Sort & In-Stock */}
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--color-stone-border)] bg-[var(--color-cream)] px-3 py-2 text-xs font-medium text-[var(--color-ink)] sm:text-sm">
                <input
                  id="catalog-instock-toggle"
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => onInStockChange(e.target.checked)}
                  className="h-4 w-4 accent-[var(--color-walnut)]"
                />
                <span>{t.catalog.inStockOnly}</span>
              </label>

              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-[var(--color-ink-subtle)]" />
                <select
                  id="catalog-sort-select"
                  value={sortBy}
                  onChange={(e) => onSortChange(e.target.value)}
                  aria-label={t.catalog.sortLabel}
                  className="input-field !w-auto py-2 text-xs font-medium sm:text-sm"
                >
                  <option value="featured">{t.catalog.sortFeatured}</option>
                  <option value="price-asc">{t.catalog.sortPriceAsc}</option>
                  <option value="price-desc">{t.catalog.sortPriceDesc}</option>
                  <option value="newest">{t.catalog.sortNewest}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-stone-border)] pt-3.5">
            <div className="flex flex-wrap items-center gap-2">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id
                return (
                  <button
                    key={cat.id}
                    id={`filter-tab-${cat.id}`}
                    type="button"
                    onClick={() => onSelectCategory(cat.id)}
                    className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                      active
                        ? 'bg-[var(--color-ink)] text-[var(--color-cream)]'
                        : 'bg-[var(--color-sand)]/70 text-[var(--color-ink-muted)] hover:bg-[var(--color-sand)] hover:text-[var(--color-ink)]'
                    }`}
                  >
                    {t.categories[cat.id]}
                  </button>
                )
              })}
            </div>

            {hasActiveFilters && (
              <button
                id="catalog-clear-filters"
                type="button"
                onClick={() => {
                  onSelectCategory('all')
                  onSearchChange('')
                  onInStockChange(false)
                }}
                className="cursor-pointer text-xs font-semibold text-[var(--color-walnut)] underline-offset-4 hover:underline"
              >
                {t.catalog.clearFilters}
              </button>
            )}
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-[#d4c7b5] bg-white px-6 py-16 text-center">
            <p className="font-display text-2xl font-medium text-[var(--color-ink)]">
              {t.catalog.emptyTitle}
            </p>
            <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
              {t.catalog.emptyDesc}
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectCategory('all')
                onSearchChange('')
                onInStockChange(false)
              }}
              className="btn-secondary mt-5 px-5 py-2.5 text-sm"
            >
              {t.catalog.clearFilters}
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => {
              const title = getLocalizedField(product.name, lang)
              const material = getLocalizedField(product.material, lang)
              const isOutOfStock = product.stock <= 0
              const isLowStock = product.stock > 0 && product.stock <= 3

              return (
                <article
                  key={product.id}
                  id={`product-card-${product.id}`}
                  onClick={() => onSelectProduct(product)}
                  className="surface-card surface-card-hover group flex cursor-pointer flex-col overflow-hidden rounded-2xl"
                >
                  {/* Product Image */}
                  <div className="relative overflow-hidden bg-[var(--color-sand)]">
                    <img
                      src={resolveImageUrl(product.image)}
                      alt={title}
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Top Left Badge */}
                    {product.badge && t.catalog.badges[product.badge] && (
                      <span
                        className={`absolute left-3 top-3 rounded-md px-2.5 py-1 text-[11px] font-semibold tracking-wide ${
                          product.badge === 'sale'
                            ? 'bg-[var(--color-walnut)] text-white'
                            : 'bg-[var(--color-cream)]/95 text-[var(--color-ink)]'
                        }`}
                      >
                        {t.catalog.badges[product.badge]}
                      </span>
                    )}

                    {/* Quick View Pill on Hover */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        onSelectProduct(product)
                      }}
                      className="absolute bottom-3 right-3 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--color-ink)]/85 px-3 py-1.5 text-xs font-medium text-white opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>{t.catalog.viewDetails}</span>
                    </button>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2 text-xs text-[var(--color-ink-subtle)]">
                      <span>{t.categories[product.category]}</span>
                      <span
                        className={`font-medium ${
                          isOutOfStock
                            ? 'text-[var(--color-crimson)]'
                            : isLowStock
                              ? 'text-[var(--color-amber-warn)]'
                              : 'text-[var(--color-sage)]'
                        }`}
                      >
                        {isOutOfStock
                          ? t.catalog.outOfStock
                          : isLowStock
                            ? `${product.stock} ${t.catalog.leftUnit}`
                            : t.catalog.inStock}
                      </span>
                    </div>

                    <h3 className="mt-1.5 text-base font-semibold leading-snug text-[var(--color-ink)] transition-colors group-hover:text-[var(--color-walnut)]">
                      {title}
                    </h3>

                    <p className="mt-1 line-clamp-1 text-xs text-[var(--color-ink-muted)]">
                      {material}
                    </p>

                    <div className="mt-auto pt-4">
                      <div className="flex items-baseline gap-2">
                        <span className="text-base font-bold text-[var(--color-ink)] tabular-nums">
                          {formatPrice(product.price, lang)}
                        </span>
                        {product.oldPrice && product.oldPrice > product.price && (
                          <span className="text-xs text-[var(--color-ink-subtle)] line-through tabular-nums">
                            {formatPrice(product.oldPrice, lang)}
                          </span>
                        )}
                      </div>

                      <div className="mt-3.5 flex gap-2">
                        <button
                          id={`add-to-cart-${product.id}`}
                          type="button"
                          disabled={isOutOfStock}
                          onClick={(e) => handleQuickAdd(e, product)}
                          className="btn-primary flex-1 px-3.5 py-2.5 text-xs sm:text-sm"
                        >
                          <ShoppingBag className="h-4 w-4" />
                          <span>
                            {isOutOfStock
                              ? t.catalog.outOfStock
                              : t.catalog.addToCart}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
