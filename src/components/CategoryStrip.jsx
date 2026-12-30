import { useStore } from '../context/StoreContext'
import { CATEGORIES } from '../data/translations'

const CATEGORY_PREVIEW_IMAGE = {
  living: './images/sofa-samarqand.jpg',
  bedroom: './images/bed-buxoro.jpg',
  kitchen: './images/dining-table.jpg',
  lighting: './images/table-lamp.jpg',
  decor: './images/ceramic-decor.jpg',
}

export default function CategoryStrip({ selectedCategory, onSelectCategory }) {
  const { products, t } = useStore()

  const roomCategories = CATEGORIES.filter((cat) => cat.id !== 'all')

  const getCount = (catId) =>
    products.filter((product) => product.category === catId).length

  return (
    <section
      id="categories"
      className="border-y border-[var(--color-stone-border)] bg-[var(--color-sand)]/55 py-12 lg:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-3xl">
              {t.categories.title}
            </h2>
            <p className="mt-1.5 text-sm text-[var(--color-ink-muted)]">
              {t.categories.subtitle}
            </p>
          </div>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {roomCategories.map((cat) => {
            const active = selectedCategory === cat.id
            const count = getCount(cat.id)
            return (
              <button
                key={cat.id}
                id={`category-card-${cat.id}`}
                type="button"
                onClick={() => {
                  onSelectCategory(active ? 'all' : cat.id)
                  const catalogEl = document.getElementById('catalog')
                  if (catalogEl) {
                    catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                }}
                className={`group cursor-pointer overflow-hidden rounded-xl border text-left transition-all ${
                  active
                    ? 'border-[var(--color-walnut)] bg-white ring-2 ring-[var(--color-walnut)]/20'
                    : 'border-[var(--color-stone-border)] bg-white hover:border-[#cbbba6]'
                }`}
              >
                <div className="overflow-hidden bg-[var(--color-sand)]">
                  <img
                    src={CATEGORY_PREVIEW_IMAGE[cat.id]}
                    alt={t.categories[cat.id]}
                    className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-3.5">
                  <div className="text-sm font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-walnut)]">
                    {t.categories[cat.id]}
                  </div>
                  <div className="mt-0.5 text-xs text-[var(--color-ink-subtle)] tabular-nums">
                    {count} {t.categories.itemsCount}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
