import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'

const DAY_STYLES = [
  { card: 'bg-amber-50 ring-amber-100', icon: 'text-amber-500', tag: 'bg-amber-100 text-amber-700' },
  { card: 'bg-violet-50 ring-violet-100', icon: 'text-violet-500', tag: 'bg-violet-100 text-violet-700' },
]

export default function YouthWorshipPage() {
  const { t } = useLanguage()
  const y = (key) => t(`youth.${key}`)
  const w = (key) => t(`worship.${key}`)
  const services = y('services')

  return (
    <main>
      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-violet-600 to-indigo-700 px-4 py-16 sm:py-24">
        <div className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-violet-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-12 h-52 w-52 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="relative mx-auto max-w-2xl text-center">
          <nav className="mb-4 flex items-center justify-center gap-2 text-xs text-violet-200">
            <Link to="/youth" className="hover:text-white transition-colors">{y('title')}</Link>
            <span>›</span>
            <span className="text-white">{t('nav.youthWorship')}</span>
          </nav>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">{y('worshipTitle')}</h1>
          <p className="mt-4 text-base leading-relaxed text-violet-100 sm:text-lg">{y('worshipSubtitle')}</p>
        </div>
      </section>

      {/* ── Schedule ── */}
      <section className="px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl">
          <SectionHeader eyebrow={y('scheduleEyebrow')} title={y('scheduleTitle')} />
          <div className="mt-10 space-y-5">
            {services.map((svc, i) => (
              <div key={i} className={`rounded-2xl p-6 ring-1 sm:p-8 ${DAY_STYLES[i % 2].card}`}>
                <div className="mb-4 flex items-center gap-2">
                  <span className="text-base font-bold text-gray-700">{svc.day}</span>
                </div>
                <div className="rounded-xl bg-white/70 p-5 ring-1 ring-white backdrop-blur-sm">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-semibold text-gray-900">{svc.name}</h3>
                    <span className="shrink-0 text-base font-bold text-gray-900">{svc.time}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-gray-500">{svc.duration}</p>
                  <p className="mt-3 text-sm leading-relaxed text-gray-600">{svc.desc}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {svc.tags.map((tag) => (
                      <span key={tag} className={`rounded-full px-2 py-0.5 text-xs font-medium ${DAY_STYLES[i % 2].tag}`}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Location ── */}
      <section className="bg-gray-50 px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl">
          <SectionHeader eyebrow={y('locationEyebrow')} title={y('locationTitle')} />
          <div className="mt-10 overflow-hidden rounded-2xl shadow-sm ring-1 ring-gray-200">
            <div className="flex h-48 flex-col items-center justify-center gap-3 bg-gray-100 sm:h-64">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-gray-200">
                <MapPinIcon />
              </div>
              <p className="text-sm font-semibold text-gray-700">{w('mapPlaceholder')}</p>
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(t('worship.address'))}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-violet-700"
              >
                {w('openMaps')}
              </a>
            </div>
            <div className="grid divide-y divide-gray-100 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {[
                { label: '📍', value: t('worship.address') },
                { label: w('contactPhone'), value: '+49 30 12345678' },
                { label: w('contactEmail'), value: 'jugend@gnadengemeinde.de' },
              ].map((item, i) => (
                <div key={i} className="px-5 py-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">{item.label}</p>
                  <p className="mt-1 text-sm font-medium text-gray-800">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

function SectionHeader({ eyebrow, title }) {
  return (
    <div className="text-center">
      <span className="text-xs font-semibold uppercase tracking-widest text-violet-500">{eyebrow}</span>
      <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">{title}</h2>
    </div>
  )
}
function MapPinIcon() {
  return <svg className="h-6 w-6 text-violet-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" /></svg>
}
