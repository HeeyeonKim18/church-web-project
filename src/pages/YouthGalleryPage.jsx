import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore'
import { db } from '../firebaseConfig'
import { useLanguage } from '../i18n/LanguageContext'

const CAT_STYLES = {
  Worship: 'bg-amber-100 text-amber-700',
  Event: 'bg-violet-100 text-violet-700',
  Fellowship: 'bg-rose-100 text-rose-700',
  Other: 'bg-gray-100 text-gray-600',
}

export default function YouthGalleryPage() {
  const { t, tCat } = useLanguage()
  const y = (key) => t(`youth.${key}`)

  const [photos, setPhotos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('All')
  const [lightbox, setLightbox] = useState(null) // index into filtered

  useEffect(() => {
    const fetchPhotos = async () => {
      setLoading(true)
      setError('')
      try {
        const q = query(collection(db, 'youthGallery'), orderBy('timestamp', 'desc'), limit(200))
        const snap = await getDocs(q)
        setPhotos(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
      } catch {
        setError(y('galleryError'))
      } finally {
        setLoading(false)
      }
    }
    fetchPhotos()
  }, [])

  const cats = ['All', ...Array.from(new Set(photos.map((p) => p.category)))]
  const filtered = filter === 'All' ? photos : photos.filter((p) => p.category === filter)

  const prev = useCallback(() => setLightbox((i) => (i > 0 ? i - 1 : filtered.length - 1)), [filtered.length])
  const next = useCallback(() => setLightbox((i) => (i < filtered.length - 1 ? i + 1 : 0)), [filtered.length])

  useEffect(() => {
    if (lightbox === null) return
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') prev()
      else if (e.key === 'ArrowRight') next()
      else if (e.key === 'Escape') setLightbox(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightbox, prev, next])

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
            <span className="text-white">{t('nav.youthGallery')}</span>
          </nav>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">{y('galleryTitle')}</h1>
          <p className="mt-4 text-base leading-relaxed text-violet-100 sm:text-lg">{y('gallerySubtitle')}</p>
          {!loading && photos.length > 0 && (
            <p className="mt-2 text-sm text-violet-200">{y('photoCount')(photos.length)}</p>
          )}
        </div>
      </section>

      {/* Grid */}
      <section className="px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-6xl">
          {/* Category filter */}
          {!loading && photos.length > 0 && (
            <div className="mb-8 flex flex-wrap gap-2">
              {cats.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    filter === cat ? 'bg-violet-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {cat === 'All' ? y('galleryAll') : tCat('youthGallery', cat)}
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
                <PhotoIcon className="h-8 w-8 text-gray-300" />
              </div>
              <p className="font-medium text-gray-700">{y('galleryEmpty')}</p>
              <p className="mt-1 text-sm text-gray-400">{y('galleryEmptyNote')}</p>
            </div>
          )}
          {!loading && !error && filtered.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {filtered.map((photo, idx) => (
                <button
                  key={photo.id}
                  onClick={() => setLightbox(idx)}
                  className="group relative aspect-square overflow-hidden rounded-xl bg-gray-100 shadow-xs ring-1 ring-gray-100 transition hover:shadow-md"
                >
                  <img
                    src={photo.downloadURL}
                    alt={photo.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/0 transition group-hover:bg-black/20" />
                  <div className="absolute bottom-0 left-0 right-0 translate-y-full bg-gradient-to-t from-black/70 p-3 transition-transform group-hover:translate-y-0">
                    <p className="truncate text-xs font-semibold text-white">{photo.title}</p>
                    {photo.category && (
                      <span className={`mt-1 inline-block rounded-full px-1.5 py-0.5 text-xs font-medium ${CAT_STYLES[photo.category] ?? CAT_STYLES.Other}`}>
                        {tCat('youthGallery', photo.category)}
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox */}
      {lightbox !== null && filtered[lightbox] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 px-4"
          onClick={(e) => { if (e.target === e.currentTarget) setLightbox(null) }}
        >
          <button onClick={() => setLightbox(null)} className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20">
            <XIcon />
          </button>
          <button onClick={prev} className="absolute left-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20">
            <ChevronLeftIcon />
          </button>
          <div className="flex max-h-[85vh] max-w-4xl flex-col items-center gap-3">
            <img
              src={filtered[lightbox].downloadURL}
              alt={filtered[lightbox].title}
              className="max-h-[75vh] w-auto rounded-xl object-contain shadow-2xl"
            />
            <div className="flex items-center gap-3">
              <p className="text-sm font-semibold text-white">{filtered[lightbox].title}</p>
              {filtered[lightbox].category && (
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${CAT_STYLES[filtered[lightbox].category] ?? CAT_STYLES.Other}`}>
                  {tCat('youthGallery', filtered[lightbox].category)}
                </span>
              )}
              <span className="text-xs text-gray-400">{lightbox + 1} / {filtered.length}</span>
            </div>
          </div>
          <button onClick={next} className="absolute right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20">
            <ChevronRightIcon />
          </button>
        </div>
      )}
    </main>
  )
}

function PhotoIcon({ className }) {
  return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></svg>
}
function XIcon() {
  return <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
}
function ChevronLeftIcon() {
  return <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>
}
function ChevronRightIcon() {
  return <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>
}
