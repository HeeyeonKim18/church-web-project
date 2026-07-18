import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore'
import { db } from '../firebaseConfig'
import { useLanguage } from '../i18n/LanguageContext'
import { useChurchInfo } from '../contexts/ChurchInfoContext'

const CAT_STYLES = {
  Urgent: 'bg-red-100 text-red-700',
  Event: 'bg-amber-100 text-amber-700',
  General: 'bg-gray-100 text-gray-600',
}

export default function NoticesPreview() {
  const { t, tCat, lang } = useLanguage()
  const n = (key) => t(`notices.${key}`)
  const info = useChurchInfo()
  const ko = lang === 'ko'

  const [notices, setNotices] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchNotices = async () => {
      try {
        const q = query(collection(db, 'notices'), orderBy('timestamp', 'desc'), limit(20))
        const snap = await getDocs(q)
        const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        docs.sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0))
        setNotices(docs.slice(0, 5))
      } catch {
        // silent fail — preview is non-critical
      } finally {
        setLoading(false)
      }
    }
    fetchNotices()
  }, [])

  const formatDate = (ts) => {
    if (!ts) return ''
    const d = ts.toDate ? ts.toDate() : new Date(ts)
    return d.toLocaleDateString(lang === 'ko' ? 'ko-KR' : 'de-DE', { month: 'short', day: 'numeric' })
  }

  if (!loading && notices.length === 0) return null

  const address = info.address || 'Eisenbahnstraße 17, 04315 Leipzig'
  const services = info.services ?? []

  return (
    <section className="border-b border-gray-100 bg-white px-4 py-10 sm:py-12">
      <div className="mx-auto max-w-4xl">
        <div className="grid gap-8 lg:grid-cols-5 lg:items-start">

          {/* ── Left: Notices ── */}
          <div className="lg:col-span-3">
            <div className="mb-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50">
                  <BellIcon />
                </div>
                <h2 className="text-base font-bold text-gray-900">{n('title')}</h2>
              </div>
              <Link
                to="/notices"
                className="flex items-center gap-1 text-xs font-semibold text-indigo-600 transition hover:text-indigo-800"
              >
                {n('previewMore')}
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </Link>
            </div>

            {loading && (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-14 animate-pulse rounded-xl bg-gray-100" />
                ))}
              </div>
            )}

            {!loading && (
              <ul className="space-y-2">
                {notices.map((item) => (
                  <li key={item.id}>
                    <Link
                      to="/notices"
                      className="group flex items-center gap-3 rounded-xl bg-gray-50 px-4 py-3.5 ring-1 ring-gray-100 transition hover:bg-indigo-50 hover:ring-indigo-100 hover:shadow-sm"
                    >
                      <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center">
                        {item.isPinned && <PinIcon className="h-3.5 w-3.5 text-indigo-400" />}
                      </span>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${CAT_STYLES[item.category] ?? CAT_STYLES.General}`}>
                        {tCat('notices', item.category)}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-medium text-gray-800 transition-colors group-hover:text-indigo-600">
                        {item.title}
                      </span>
                      <span className="shrink-0 text-xs text-gray-400">{formatDate(item.timestamp)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* ── Right: Worship Info Panel ── */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl bg-indigo-50 p-5 ring-1 ring-indigo-100">
              <div className="mb-3 flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100">
                  <ClockIcon />
                </div>
                <h3 className="text-sm font-bold text-gray-900">
                  {ko ? '예배 안내' : 'Gottesdienste'}
                </h3>
              </div>

              <div className="space-y-2">
                {services.length > 0 ? (
                  services.slice(0, 2).map((svc, i) => (
                    <div key={i} className="rounded-xl bg-white p-3 shadow-xs">
                      <p className="text-xs font-semibold text-indigo-600">
                        {ko ? svc.day_ko : svc.day_de}
                      </p>
                      {(svc.sessions ?? []).map((s, j) => (
                        <div key={j} className="mt-1.5 flex items-center justify-between">
                          <p className="text-xs text-gray-600">{ko ? s.name_ko : s.name_de}</p>
                          <span className="text-xs font-semibold text-gray-900">{s.time}</span>
                        </div>
                      ))}
                    </div>
                  ))
                ) : (
                  <div className="rounded-xl bg-white p-3 shadow-xs">
                    <p className="text-xs font-semibold text-indigo-600">
                      {ko ? '주일예배' : 'Sonntagsgottesdienst'}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between">
                      <p className="text-xs text-gray-600">{ko ? '1부 예배' : '1. Gottesdienst'}</p>
                      <span className="text-xs font-semibold text-gray-900">11:00</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-3 flex items-start gap-2 rounded-xl bg-white p-3 shadow-xs">
                <LocationPinIcon />
                <p className="text-xs leading-relaxed text-gray-500">{address}</p>
              </div>

              <Link
                to="/worship"
                className="mt-3 flex w-full items-center justify-center gap-1 rounded-xl bg-indigo-600 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
              >
                {ko ? '예배 정보 더보기' : 'Mehr erfahren'}
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </Link>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}

function BellIcon() {
  return (
    <svg className="h-4 w-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
    </svg>
  )
}
function PinIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M16 9V4h1a1 1 0 000-2H7a1 1 0 000 2h1v5l-2 3h10l-2-3zM12 21l-3-6h6l-3 6z" />
    </svg>
  )
}
function ClockIcon() {
  return (
    <svg className="h-4 w-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2m4-2a8 8 0 11-16 0 8 8 0 0116 0z" />
    </svg>
  )
}
function LocationPinIcon() {
  return (
    <svg className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
    </svg>
  )
}
