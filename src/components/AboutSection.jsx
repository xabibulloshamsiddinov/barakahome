import { useStore } from '../context/StoreContext'

export default function AboutSection() {
  const { t } = useStore()

  const pillars = [
    { num: '01', title: t.about.p1Title, desc: t.about.p1Desc },
    { num: '02', title: t.about.p2Title, desc: t.about.p2Desc },
    { num: '03', title: t.about.p3Title, desc: t.about.p3Desc },
  ]

  return (
    <section
      id="about"
      className="border-t border-[var(--color-stone-border)] bg-[var(--color-sand)]/50 py-16 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[var(--color-stone-border)] bg-white">
              <img
                src="./images/walnut-credenza.jpg"
                alt="Baraka Home walnut craftsmanship"
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-walnut)]">
              {t.about.eyebrow}
            </p>
            <h2 className="font-display mt-3 text-3xl font-semibold leading-tight tracking-tight text-[var(--color-ink)] sm:text-4xl">
              {t.about.title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--color-ink-muted)]">
              {t.about.lead}
            </p>

            <div className="mt-8 space-y-5 border-t border-[var(--color-stone-border)] pt-7">
              {pillars.map((pillar) => (
                <div key={pillar.num} className="flex gap-4">
                  <span className="font-display text-lg font-semibold text-[var(--color-brass)] tabular-nums">
                    {pillar.num}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--color-ink)]">
                      {pillar.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--color-ink-muted)]">
                      {pillar.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
