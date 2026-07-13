import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'

const VALUE_STYLES = [
  { bg: 'bg-violet-50', text: 'text-violet-500' },
  { bg: 'bg-sky-50', text: 'text-sky-500' },
  { bg: 'bg-emerald-50', text: 'text-emerald-500' },
]
const VALUE_ICONS = [<PrayIcon />, <BookOpenIcon />, <SparkIcon />]

const QUICK_LINKS = [
  { to: '/youth/worship', icon: <SunQIcon />, labelKey: 'youthWorship', color: 'bg-amber-50 text-amber-600 ring-amber-100' },
  { to: '/youth/events', icon: <CalIcon />, labelKey: 'youthEvents', color: 'bg-violet-50 text-violet-600 ring-violet-100' },
  { to: '/youth/gallery', icon: <PhotoQIcon />, labelKey: 'youthGallery', color: 'bg-rose-50 text-rose-600 ring-rose-100' },
]

export default function YouthPage() {
  const { t } = useLanguage()
  const y = (key) => t(`youth.${key}`)
  const values = y('values')

  return (
    <main>
      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-violet-600 to-indigo-700 px-4 py-16 sm:py-24">
        <div className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full bg-violet-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="relative mx-auto max-w-2xl text-center">
          <span className="mb-4 inline-block rounded-full bg-white/15 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-white">
            {y('eyebrow')}
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {y('title')}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-violet-100 sm:text-lg">{y('subtitle')}</p>
        </div>
      </section>

      {/* ── Quick links ── */}
      <section className="px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-4xl">
          <div className="grid gap-4 sm:grid-cols-3">
            {QUICK_LINKS.map(({ to, icon, labelKey, color }) => (
              <Link
                key={to}
                to={to}
                className={`group flex items-center gap-4 rounded-2xl bg-white p-5 ring-1 transition hover:shadow-md ${color.split(' ')[2]}`}
              >
                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${color.split(' ')[0]} ${color.split(' ')[1]}`}>
                  {icon}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900 group-hover:text-violet-600 transition-colors">
                    {t(`nav.${labelKey}`)}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-gray-400 group-hover:text-violet-500 transition-colors">
                    바로 가기
                    <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                    </svg>
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Who we are ── */}
      <section className="bg-gray-50 px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-violet-500">
                {y('introEyebrow')}
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                {y('introTitle')}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-gray-500">{y('introBody')}</p>
            </div>
            {/* Decorative quote card */}
            <div className="rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-700 p-8 text-white">
              <div className="mb-4 text-3xl font-black text-violet-300">"</div>
              <p className="text-lg font-semibold leading-snug">
                청년이여, 네 어린 때를 즐거워하며 네 청년의 날들을 마음에 기뻐하여
              </p>
              <p className="mt-2 text-sm text-violet-200 italic">
                Freue dich, junger Mensch, in deiner Jugend
              </p>
              <footer className="mt-4 text-xs text-violet-300">전도서 / Prediger 11:9</footer>
            </div>
          </div>
        </div>
      </section>

      {/* ── Values ── */}
      <section className="px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-violet-500">
              {y('joinEyebrow')}
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              우리가 함께하는 방식 / Wie wir gemeinsam sind
            </h2>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {values.map((card, i) => (
              <div key={i} className="rounded-2xl bg-white p-6 shadow-xs ring-1 ring-gray-100">
                <div className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl ${VALUE_STYLES[i].bg} ${VALUE_STYLES[i].text}`}>
                  {VALUE_ICONS[i]}
                </div>
                <h3 className="text-base font-semibold text-gray-900">{card.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-500">{card.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <div className="rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-700 px-8 py-12 sm:px-16">
            <span className="text-xs font-semibold uppercase tracking-widest text-violet-300">
              {y('joinEyebrow')}
            </span>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">{y('joinTitle')}</h2>
            <p className="mt-4 text-base text-violet-100">{y('joinBody')}</p>
            <Link
              to="/youth/worship"
              className="mt-8 inline-block rounded-xl bg-white px-8 py-3 text-sm font-semibold text-violet-700 transition hover:bg-violet-50"
            >
              {y('joinButton')}
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}

function PrayIcon() {
  return <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
}
function BookOpenIcon() {
  return <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" /></svg>
}
function SparkIcon() {
  return <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" /></svg>
}
function SunQIcon() {
  return <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" /></svg>
}
function CalIcon() {
  return <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" /></svg>
}
function PhotoQIcon() {
  return <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></svg>
}
