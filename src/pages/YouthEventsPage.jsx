import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore'
import { db } from '../firebaseConfig'
import { useLanguage } from '../i18n/LanguageContext'

const CAT_STYLES = {
  Retreat: 'bg-violet-100 text-violet-700',
  Special: 'bg-amber-100 text-amber-700',
  Social: 'bg-rose-100 text-rose-700',
  Regular: 'bg-gray-100 text-gray-600',
}

export default function YouthEventsPage() {
  const { t, tCat, lang } = useLanguage()
  const y = (key) => t(`youth.${key}`)

  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true)
      setError('')
      try {
        const q = query(collection(db, 'youthEvents'), orderBy('timestamp', 'desc'), limit(100))
        const snap = await getDocs(q)
        const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        docs.sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0))
        setEvents(docs)
      } catch {
        setError(y('eventsError'))
      } finally {
        setLoading(false)
      }
    }
    fetchEvents()
  }, [])

  const cats = ['All', ...Array.from(new Set(events.map((e) => e.category)))]
  const filtered = filter === 'All' ? events : events.filter((e) => e.category === filter)

  const formatDate = (ts) => {
    if (!ts) return ''
    const d = ts.toDate ? ts.toDate() : new Date(ts)
    return d.toLocaleDateString(lang === 'ko' ? 'ko-KR' : 'de-DE', { year: 'numeric', month: 'long', day: 'numeric' })
  }

  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-violet-600 to-indigo-700 px-4 py-16 sm:py-24">
        <div className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-violet-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-12 h-52 w-52 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="relative mx-auto max-w-2xl text-center">
          <nav className="mb-4 flex items-center justify-center gap-2 text-xs text-violet-200">
            <Link to="/youth" className="hover:text-white transition-colors">{y('title')}</Link>
            <span>›</span>
            <span className="text-white">{t('nav.youthEvents')}</span>
          </nav>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">{y('eventsTitle')}</h1>
          <p className="mt-4 text-base leading-relaxed text-violet-100 sm:text-lg">{y('eventsSubtitle')}</p>
        </div>
      </section>

      {/* List */}
      <section className="px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          {/* Filter */}
          {!loading && events.length > 0 && (
            <div className="mb-8 flex flex-wrap gap-2">
              {cats.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    filter === cat ? 'bg-violet-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {cat === 'All' ? y('eventsAll') : tCat('youthEvents', cat)}
                </button>
              ))}
            </div>
          )}

          {loading && (
            <div className="flex justify-center py-20">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-200 border-t-violet-600" />
            </div>
          )}
          {!loading && error && (
            <div className="rounded-xl bg-red-50 px-5 py-4 text-sm text-red-700 ring-1 ring-red-100">{error}</div>
          )}
          {!loading && !error && filtered.length === 0 && (
            <div className="py-20 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100">
                <CalendarIcon className="h-8 w-8 text-gray-300" />
              </div>
              <p className="font-medium text-gray-700">{y('eventsEmpty')}</p>
              <p className="mt-1 text-sm text-gray-400">{y('eventsEmptyNote')}</p>
            </div>
          )}
          {!loading && !error && filtered.length > 0 && (
            <ul className="space-y-3">
              {filtered.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => setSelected(item)}
                    className="group w-full rounded-2xl bg-white px-5 py-4 text-left shadow-xs ring-1 ring-gray-100 transition hover:ring-violet-200 hover:shadow-sm"
                  >
                    <div className="flex items-start gap-3">
                      {item.isPinned && <PinIcon className="mt-0.5 h-4 w-4 shrink-0 text-violet-500" />}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${CAT_STYLES[item.category] ?? CAT_STYLES.Regular}`}>
                            {tCat('youthEvents', item.category)}
                          </span>
                          <span className="text-xs text-gray-400">{formatDate(item.timestamp)}</span>
                        </div>
                        <h3 className="mt-1.5 text-sm font-semibold text-gray-900 group-hover:text-violet-600 transition-colors">
                          {item.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-gray-500">{item.content}</p>
                      </div>
                      <ChevronRightIcon className="mt-1 h-4 w-4 shrink-0 text-gray-300 group-hover:text-violet-400 transition-colors" />
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Detail modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:px-4"
          onClick={(e) => { if (e.target === e.currentTarget) setSelected(null) }}
        >
          <div className="w-full max-w-lg overflow-hidden rounded-t-3xl bg-white sm:rounded-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-6 py-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${CAT_STYLES[selected.category] ?? CAT_STYLES.Regular}`}>
                  {tCat('youthEvents', selected.category)}
                </span>
                <span className="text-xs text-gray-400">{formatDate(selected.timestamp)}</span>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
              >
                <XIcon />
              </button>
            </div>
            <div className="max-h-[70vh] overflow-y-auto px-6 py-5">
              <h2 className="text-lg font-bold text-gray-900">{selected.title}</h2>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-gray-600">{selected.content}</p>
            </div>
            <div className="border-t border-gray-100 px-6 py-4">
              <button
                onClick={() => setSelected(null)}
                className="w-full rounded-xl bg-gray-100 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-200 transition"
              >
                {y('eventsClose')}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

function CalendarIcon({ className }) {
  return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" /></svg>
}
function PinIcon({ className }) {
  return <svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M16 9V4h1a1 1 0 000-2H7a1 1 0 000 2h1v5l-2 3h10l-2-3zM12 21l-3-6h6l-3 6z" /></svg>
}
function ChevronRightIcon({ className }) {
  return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>
}
function XIcon() {
  return <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
}
