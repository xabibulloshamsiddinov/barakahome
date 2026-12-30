import { Clock, MapPin, Phone, Send } from 'lucide-react'
import { useState } from 'react'
import { useStore } from '../context/StoreContext'

export default function Footer({ onNavigateAdmin }) {
  const { t, showToast } = useStore()
  const [email, setEmail] = useState('')

  const handleSubscribe = (e) => {
    e.preventDefault()
    if (!email.trim()) return
    showToast(t.footer.subscribedToast)
    setEmail('')
  }

  return (
    <footer
      id="contact"
      className="bg-[var(--color-ink)] text-[#e7e1d8]"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#faf7f2] text-sm font-bold text-[#1c1917]">
                BH
              </span>
              <span className="font-display text-2xl font-semibold text-white">
                Baraka <span className="text-[var(--color-brass)]">Home</span>
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#b9b0a4]">
              {t.footer.tagline}
            </p>
          </div>

          {/* Showroom & Contact */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-brass)]">
              {t.footer.showroomTitle}
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#cfc7bc]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-brass)]" />
                <span>{t.footer.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[var(--color-brass)]" />
                <a
                  href="tel:+998712004545"
                  className="transition-colors hover:text-white"
                >
                  +998 71 200 45 45
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[var(--color-brass)]" />
                <span>{t.footer.hours}</span>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-brass)]">
              {t.footer.linksTitle}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#cfc7bc]">
              <li>
                <a href="#categories" className="hover:text-white">
                  {t.nav.categories}
                </a>
              </li>
              <li>
                <a href="#catalog" className="hover:text-white">
                  {t.nav.catalog}
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-white">
                  {t.nav.about}
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onNavigateAdmin}
                  className="cursor-pointer text-left text-[#cfc7bc] hover:text-white"
                >
                  {t.nav.admin}
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-brass)]">
              {t.footer.newsletterTitle}
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-[#b9b0a4]">
              {t.footer.newsletterDesc}
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex gap-2">
              <input
                id="newsletter-email-input"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.footer.emailPlaceholder}
                className="w-full rounded-lg border border-[#3a342e] bg-[#26221f] px-3.5 py-2.5 text-sm text-white placeholder-[#8e857a] focus:border-[var(--color-brass)] focus:outline-none"
              />
              <button
                id="newsletter-submit-btn"
                type="submit"
                aria-label={t.footer.subscribe}
                className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[var(--color-walnut)] px-3.5 py-2.5 text-white transition-colors hover:bg-[var(--color-brass)]"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 border-t border-[#2f2a25] pt-6 text-center text-xs text-[#8e857a]">
          {t.footer.rights}
        </div>
      </div>
    </footer>
  )
}
