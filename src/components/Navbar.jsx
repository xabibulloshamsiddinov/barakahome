import { Menu, ShieldCheck, ShoppingBag, X } from 'lucide-react'
import { useState } from 'react'
import { useStore } from '../context/StoreContext'
import { LANGUAGES } from '../data/translations'

export default function Navbar({ onOpenCart, onNavigateAdmin }) {
  const { lang, setLang, t, cartCount } = useStore()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navLinks = [
    { href: '#categories', label: t.nav.categories },
    { href: '#catalog', label: t.nav.catalog },
    { href: '#about', label: t.nav.about },
    { href: '#contact', label: t.nav.contact },
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-stone-border)] bg-[var(--color-cream)]/92 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Wordmark */}
        <a
          href="#top"
          id="brand-logo"
          className="flex items-center gap-2.5 text-[var(--color-ink)] no-underline"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-ink)] text-sm font-semibold tracking-wider text-[var(--color-cream)]">
            BH
          </span>
          <span className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
            Baraka <span className="text-[var(--color-walnut)]">Home</span>
          </span>
        </a>

        {/* Desktop Nav Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 lg:flex"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[var(--color-ink-muted)] transition-colors hover:text-[var(--color-walnut)]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions: Language Switcher + Admin + Cart */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Language Switcher */}
          <div
            role="group"
            aria-label="Language selector"
            className="flex items-center rounded-lg border border-[var(--color-stone-border)] bg-white p-0.5"
          >
            {LANGUAGES.map((item) => {
              const active = lang === item.code
              return (
                <button
                  key={item.code}
                  id={`lang-${item.code}`}
                  type="button"
                  onClick={() => setLang(item.code)}
                  className={`cursor-pointer rounded-md px-2 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[var(--color-ink)] text-[var(--color-cream)]'
                      : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </div>

          {/* Admin Button */}
          <button
            id="nav-admin-btn"
            type="button"
            onClick={onNavigateAdmin}
            className="hidden items-center gap-1.5 rounded-lg border border-[var(--color-stone-border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--color-ink)] transition-colors hover:bg-[var(--color-sand)] sm:inline-flex cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4 text-[var(--color-walnut)]" />
            <span>{t.nav.admin}</span>
          </button>

          {/* Cart Button */}
          <button
            id="nav-cart-btn"
            type="button"
            onClick={onOpenCart}
            aria-label={t.nav.cart}
            className="relative inline-flex items-center gap-2 rounded-lg bg-[var(--color-ink)] px-3.5 py-2 text-xs font-semibold text-[var(--color-cream)] transition-colors hover:bg-[var(--color-walnut)] cursor-pointer sm:text-sm"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">{t.nav.cart}</span>
            {cartCount > 0 && (
              <span
                id="nav-cart-badge"
                className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--color-brass)] px-1.5 text-[11px] font-bold text-white tabular-nums"
              >
                {cartCount}
              </span>
            )}
          </button>

          {/* Mobile Menu Toggle */}
          <button
            id="nav-mobile-toggle"
            type="button"
            aria-label="Toggle menu"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-stone-border)] bg-white text-[var(--color-ink)] lg:hidden cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Nav Dropdown */}
      {mobileMenuOpen && (
        <div className="border-t border-[var(--color-stone-border)] bg-[var(--color-cream)] px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-2 py-1.5 text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-sand)]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false)
                onNavigateAdmin()
              }}
              className="mt-1 inline-flex items-center gap-2 rounded-lg border border-[var(--color-stone-border)] bg-white px-3 py-2 text-sm font-semibold text-[var(--color-ink)] cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4 text-[var(--color-walnut)]" />
              <span>{t.nav.admin}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
