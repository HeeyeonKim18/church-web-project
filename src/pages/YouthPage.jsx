import { useLanguage } from '../i18n/LanguageContext'
import { useChurchInfo } from '../contexts/ChurchInfoContext'

const VALUE_STYLES = [
  { bg: 'bg-violet-50', text: 'text-violet-500' },
  { bg: 'bg-sky-50', text: 'text-sky-500' },
  { bg: 'bg-emerald-50', text: 'text-emerald-500' },
]
const VALUE_ICONS = [<PrayIcon />, <BookOpenIcon />, <SparkIcon />]

const DAY_STYLES = [
  { card: 'bg-amber-50 ring-amber-100', tag: 'bg-amber-100 text-amber-700' },
  { card: 'bg-violet-50 ring-violet-100', tag: 'bg-violet-100 text-violet-700' },
]

const DORM_ICONS = {
  location: <LocationIcon />,
  people: <PeopleIcon />,
  money: <MoneyIcon />,
  community: <HeartIcon />,
}

export default function YouthPage() {
  const { t } = useLanguage()
  const info = useChurchInfo()
  const y = (key) => t(`youth.${key}`)
  const values = y('values')
  const services = y('services')
  const dormDetails = y('dormDetails')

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
          <p className="mt-4 px-4 text-base leading-relaxed text-violet-100 break-keep sm:text-lg">{y('subtitle')}</p>
        </div>
      </section>

      {/* ── 사역 소개 ── */}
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

          <div className="mt-12 grid gap-6 sm:grid-cols-3">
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

      {/* ── 예배시간 ── */}
      <section className="px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-violet-500">
              {y('scheduleEyebrow')}
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              {y('scheduleTitle')}
            </h2>
            <p className="mt-3 text-sm text-gray-500">{y('worshipSubtitle')}</p>
          </div>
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

      {/* ── 기숙사 정보 ── */}
      <section className="bg-gray-50 px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-violet-500">
              {y('dormEyebrow')}
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              {y('dormTitle')}
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-gray-500 break-keep">{y('dormSubtitle')}</p>
          </div>

          <div className="mt-10 overflow-hidden rounded-2xl bg-white ring-1 ring-gray-200 shadow-sm">
            <div className="bg-gradient-to-br from-violet-600 to-indigo-700 px-8 py-10 text-white">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/20">
                  <BuildingIcon />
                </div>
                <div>
                  <h3 className="text-lg font-bold">{y('dormTitle')}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-violet-100">{y('dormBody')}</p>
                </div>
              </div>
            </div>

            <div className="grid gap-0 divide-y divide-gray-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              {dormDetails.map((item, i) => (
                <div key={i} className={`p-6 ${i >= 2 ? 'sm:border-t sm:border-gray-100' : ''}`}>
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-violet-50 text-violet-500">
                    {DORM_ICONS[item.icon]}
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900">{item.title}</h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-gray-500">{item.body}</p>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 bg-violet-50 px-6 py-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-gray-600">{y('dormNote')}</p>
                <a
                  href={`mailto:${info?.email || ''}`}
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700"
                >
                  <MailIcon />
                  {y('dormContact')}
                </a>
              </div>
            </div>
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
function BuildingIcon() {
  return <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z" /></svg>
}
function LocationIcon() {
  return <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" /></svg>
}
function PeopleIcon() {
  return <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" /></svg>
}
function MoneyIcon() {
  return <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" /></svg>
}
function HeartIcon() {
  return <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" /></svg>
}
function MailIcon() {
  return <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" /></svg>
}
