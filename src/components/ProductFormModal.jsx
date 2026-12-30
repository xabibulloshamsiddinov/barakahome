import { Upload, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useStore } from '../context/StoreContext'
import { STUDIO_GALLERY } from '../data/initialProducts'
import { CATEGORIES, resolveImageUrl } from '../data/translations'

const EMPTY_FORM = {
  nameUz: '',
  nameRu: '',
  nameEn: '',
  descUz: '',
  descRu: '',
  descEn: '',
  category: 'living',
  sku: '',
  price: '',
  oldPrice: '',
  stock: '5',
  dimensions: '',
  material: '',
  finish: '',
  warranty: '3 yil',
  badge: '',
  featured: false,
  image: './images/sofa-samarqand.jpg',
}

function buildInitialForm(product) {
  if (product) {
    return {
      nameUz: product.name?.uz || '',
      nameRu: product.name?.ru || '',
      nameEn: product.name?.en || '',
      descUz: product.description?.uz || '',
      descRu: product.description?.ru || '',
      descEn: product.description?.en || '',
      category: product.category || 'living',
      sku: product.sku || '',
      price: String(product.price ?? ''),
      oldPrice: product.oldPrice ? String(product.oldPrice) : '',
      stock: String(product.stock ?? 0),
      dimensions: product.dimensions || '',
      material:
        typeof product.material === 'string'
          ? product.material
          : product.material?.uz || '',
      finish:
        typeof product.finish === 'string'
          ? product.finish
          : product.finish?.uz || '',
      warranty:
        typeof product.warranty === 'string'
          ? product.warranty
          : product.warranty?.uz || '3 yil',
      badge: product.badge || '',
      featured: Boolean(product.featured),
      image: product.image || './images/sofa-samarqand.jpg',
    }
  }

  const randomNum = Math.floor(600 + Math.random() * 350)
  return {
    ...EMPTY_FORM,
    sku: `BH-NW-${randomNum}`,
  }
}

export default function ProductFormModal({ product, onClose, onSave }) {
  const { t } = useStore()
  const [form, setForm] = useState(() => buildInitialForm(product))
  const [error, setError] = useState('')

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  const categoryOptions = CATEGORIES.filter((c) => c.id !== 'all')

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      setError('Image must be smaller than 2 MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, image: reader.result }))
        setError('')
      }
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const priceNum = Number(form.price)
    const stockNum = Number(form.stock)

    if (
      !form.nameUz.trim() ||
      !form.descUz.trim() ||
      Number.isNaN(priceNum) ||
      priceNum <= 0 ||
      Number.isNaN(stockNum) ||
      stockNum < 0
    ) {
      setError(t.admin.form.requiredError)
      return
    }

    const oldPriceNum = form.oldPrice ? Number(form.oldPrice) : null
    const uzName = form.nameUz.trim()
    const uzDesc = form.descUz.trim()
    const mat = form.material.trim() || 'Tabiiy yog‘och'
    const fin = form.finish.trim() || 'Tabiiy qoplama'
    const war = form.warranty.trim() || '2 yil'

    const payload = {
      sku: form.sku.trim() || `BH-${Date.now().toString().slice(-4)}`,
      category: form.category,
      name: {
        uz: uzName,
        ru: form.nameRu.trim() || uzName,
        en: form.nameEn.trim() || uzName,
      },
      description: {
        uz: uzDesc,
        ru: form.descRu.trim() || uzDesc,
        en: form.descEn.trim() || uzDesc,
      },
      price: Math.round(priceNum),
      oldPrice:
        oldPriceNum && oldPriceNum > priceNum ? Math.round(oldPriceNum) : null,
      stock: Math.floor(stockNum),
      dimensions: form.dimensions.trim() || '—',
      material: {
        uz: mat,
        ru: product?.material?.ru && form.material === product.material.uz ? product.material.ru : mat,
        en: product?.material?.en && form.material === product.material.uz ? product.material.en : mat,
      },
      finish: {
        uz: fin,
        ru: product?.finish?.ru && form.finish === product.finish.uz ? product.finish.ru : fin,
        en: product?.finish?.en && form.finish === product.finish.uz ? product.finish.en : fin,
      },
      warranty: {
        uz: war,
        ru: product?.warranty?.ru && form.warranty === product.warranty.uz ? product.warranty.ru : war,
        en: product?.warranty?.en && form.warranty === product.warranty.uz ? product.warranty.en : war,
      },
      badge: form.badge || null,
      featured: form.featured,
      image: form.image.trim() || './images/sofa-samarqand.jpg',
    }

    onSave(payload)
  }

  return (
    <div
      id="admin-product-form-modal"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-ink)]/55 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-fade-up flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--color-stone-border)] bg-[var(--color-cream)] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--color-stone-border)] bg-white px-6 py-4">
          <h2 className="font-display text-xl font-semibold text-[var(--color-ink)]">
            {product ? t.admin.form.editTitle : t.admin.form.createTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--color-ink-muted)] hover:bg-[var(--color-sand)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            {error && (
              <div className="rounded-lg border border-[#e7c4c4] bg-[#fdf2f2] px-3.5 py-2.5 text-xs font-medium text-[var(--color-crimson)]">
                {error}
              </div>
            )}

            <p className="rounded-lg bg-[var(--color-sand)]/70 px-3.5 py-2 text-xs text-[var(--color-ink-muted)]">
              {t.admin.form.langHint}
            </p>

            {/* Names (UZ / RU / EN) */}
            <div className="grid gap-3.5 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                  {t.admin.form.nameUz}
                </label>
                <input
                  id="prod-form-name-uz"
                  type="text"
                  required
                  value={form.nameUz}
                  onChange={(e) => setForm((p) => ({ ...p, nameUz: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                  {t.admin.form.nameRu}
                </label>
                <input
                  id="prod-form-name-ru"
                  type="text"
                  value={form.nameRu}
                  onChange={(e) => setForm((p) => ({ ...p, nameRu: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                  {t.admin.form.nameEn}
                </label>
                <input
                  id="prod-form-name-en"
                  type="text"
                  value={form.nameEn}
                  onChange={(e) => setForm((p) => ({ ...p, nameEn: e.target.value }))}
                  className="input-field"
                />
              </div>
            </div>

            {/* Descriptions */}
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                  {t.admin.form.descUz}
                </label>
                <textarea
                  id="prod-form-desc-uz"
                  rows={2}
                  required
                  value={form.descUz}
                  onChange={(e) => setForm((p) => ({ ...p, descUz: e.target.value }))}
                  className="input-field resize-none"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                    {t.admin.form.descRu}
                  </label>
                  <textarea
                    rows={2}
                    value={form.descRu}
                    onChange={(e) => setForm((p) => ({ ...p, descRu: e.target.value }))}
                    className="input-field resize-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                    {t.admin.form.descEn}
                  </label>
                  <textarea
                    rows={2}
                    value={form.descEn}
                    onChange={(e) => setForm((p) => ({ ...p, descEn: e.target.value }))}
                    className="input-field resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Pricing, Category, SKU, Stock */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                  {t.admin.form.category}
                </label>
                <select
                  id="prod-form-category"
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  className="input-field"
                >
                  {categoryOptions.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {t.categories[cat.id]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                  {t.admin.form.sku}
                </label>
                <input
                  id="prod-form-sku"
                  type="text"
                  value={form.sku}
                  onChange={(e) => setForm((p) => ({ ...p, sku: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                  {t.admin.form.price}
                </label>
                <input
                  id="prod-form-price"
                  type="number"
                  min={1000}
                  step={1000}
                  required
                  value={form.price}
                  onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                  className="input-field tabular-nums"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                  {t.admin.form.stock}
                </label>
                <input
                  id="prod-form-stock"
                  type="number"
                  min={0}
                  required
                  value={form.stock}
                  onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))}
                  className="input-field tabular-nums"
                />
              </div>
            </div>

            {/* Specs & Optional fields */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                  {t.admin.form.oldPrice}
                </label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={form.oldPrice}
                  onChange={(e) => setForm((p) => ({ ...p, oldPrice: e.target.value }))}
                  className="input-field tabular-nums"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                  {t.admin.form.dimensions}
                </label>
                <input
                  type="text"
                  placeholder="200 × 90 × 75 cm"
                  value={form.dimensions}
                  onChange={(e) => setForm((p) => ({ ...p, dimensions: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                  {t.admin.form.badge}
                </label>
                <select
                  value={form.badge}
                  onChange={(e) => setForm((p) => ({ ...p, badge: e.target.value }))}
                  className="input-field"
                >
                  <option value="">{t.admin.form.badgeNone}</option>
                  <option value="new">{t.catalog.badges.new}</option>
                  <option value="bestseller">{t.catalog.badges.bestseller}</option>
                  <option value="sale">{t.catalog.badges.sale}</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                  {t.admin.form.material}
                </label>
                <input
                  type="text"
                  value={form.material}
                  onChange={(e) => setForm((p) => ({ ...p, material: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                  {t.admin.form.finish}
                </label>
                <input
                  type="text"
                  value={form.finish}
                  onChange={(e) => setForm((p) => ({ ...p, finish: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--color-ink)]">
                  {t.admin.form.warranty}
                </label>
                <input
                  type="text"
                  value={form.warranty}
                  onChange={(e) => setForm((p) => ({ ...p, warranty: e.target.value }))}
                  className="input-field"
                />
              </div>
            </div>

            {/* Featured toggle */}
            <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[var(--color-ink)]">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                className="h-4 w-4 accent-[var(--color-walnut)]"
              />
              <span>{t.admin.form.featuredLabel}</span>
            </label>

            {/* Product Image Selection */}
            <div className="rounded-xl border border-[var(--color-stone-border)] bg-white p-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <img
                  src={resolveImageUrl(form.image)}
                  alt="Preview"
                  className="h-24 w-32 shrink-0 rounded-lg border border-[var(--color-stone-border)] object-cover"
                />
                <div className="flex-1 space-y-2.5">
                  <label className="block text-xs font-semibold text-[var(--color-ink)]">
                    {t.admin.form.imageUrlLabel}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={form.image}
                      onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
                      className="input-field text-xs"
                    />
                    <label className="btn-secondary shrink-0 cursor-pointer px-3 py-2 text-xs">
                      <Upload className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">
                        {t.admin.form.uploadImage}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="mt-3.5 border-t border-[var(--color-stone-border)] pt-3">
                <p className="mb-2 text-xs font-medium text-[var(--color-ink-muted)]">
                  {t.admin.form.galleryPick}
                </p>
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                  {STUDIO_GALLERY.map((item) => {
                    const selected = form.image === item.path
                    return (
                      <button
                        key={item.path}
                        type="button"
                        title={item.label}
                        onClick={() => setForm((p) => ({ ...p, image: item.path }))}
                        className={`cursor-pointer overflow-hidden rounded-lg border-2 transition-all ${
                          selected
                            ? 'border-[var(--color-walnut)] ring-2 ring-[var(--color-walnut)]/25'
                            : 'border-transparent hover:border-[#cbbba6]'
                        }`}
                      >
                        <img
                          src={item.path}
                          alt={item.label}
                          className="aspect-[4/3] w-full object-cover"
                        />
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-3 border-t border-[var(--color-stone-border)] bg-white px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary px-4 py-2.5 text-sm"
            >
              {t.admin.form.cancel}
            </button>
            <button
              id="prod-form-save-btn"
              type="submit"
              className="btn-primary px-6 py-2.5 text-sm"
            >
              {t.admin.form.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
