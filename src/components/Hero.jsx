import { ArrowRight, ShieldCheck, Trees, Truck } from 'lucide-react'
import { useStore } from '../context/StoreContext'

export default function Hero() {
  const { t } = useStore()

  return (
    <section id="top" className="relative overflow-hidden bg-[var(--color-cream)]">
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 lg:px-8 lg:pb-16 lg:pt-12">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Copy */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-walnut)]">
              {t.hero.eyebrow}
            </p>
            <h1 className="font-display mt-4 text-4xl font-semibold leading-[1.12] tracking-[-0.02em] text-[var(--color-ink)] sm:text-5xl">
              {t.hero.title}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[var(--color-ink-muted)] sm:text-[17px]">
              {t.hero.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#catalog"
                id="hero-explore-cta"
                className="btn-primary px-6 py-3.5 text-sm no-underline"
              >
                <span>{t.hero.ctaPrimary}</span>
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#about"
                id="hero-about-cta"
                className="btn-secondary px-6 py-3.5 text-sm no-underline"
              >
                {t.hero.ctaSecondary}
              </a>
            </div>
          </div>

          {/* Architectural Hero Photography */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-2xl border border-[var(--color-stone-border)] bg-[var(--color-sand)] shadow-[0_24px_60px_-28px_rgba(60,42,24,0.28)]">
              <img
                src="./images/hero-living.jpg"
                alt="Baraka Home living room collection"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Quiet Craftsmanship Trust Bar */}
        <div className="mt-10 grid gap-6 border-t border-[var(--color-stone-border)] pt-8 sm:grid-cols-3 lg:mt-14">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-sand)] text-[var(--color-walnut)]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[var(--color-ink)]">
                {t.hero.trust1Title}
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                {t.hero.trust1Desc}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-sand)] text-[var(--color-walnut)]">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[var(--color-ink)]">
                {t.hero.trust2Title}
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                {t.hero.trust2Desc}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-sand)] text-[var(--color-walnut)]">
              <Trees className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[var(--color-ink)]">
                {t.hero.trust3Title}
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                {t.hero.trust3Desc}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
