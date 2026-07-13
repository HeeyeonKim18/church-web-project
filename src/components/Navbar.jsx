import { useState, useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'
import { useSiteSettings } from '../contexts/SiteSettingsContext'

const LANGS = [
  { code: 'ko', label: '한국어' },
  { code: 'de', label: 'Deutsch' },
]

export default function Navbar() {
  const { lang, changeLang, t } = useLanguage()
  const { settings } = useSiteSettings()
  const [menuOpen, setMenuOpen] = useState(false)
  const [youthOpen, setYouthOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setMenuOpen(false)
    setYouthOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const YOUTH_LINKS = [
    { to: '/youth', label: t('nav.youthIntro') },
    { to: '/youth/worship', label: t('nav.youthWorship') },
    { to: '/youth/events', label: t('nav.youthEvents') },
    { to: '/youth/gallery', label: t('nav.youthGallery') },
  ]

  const NAV_LINKS = [
    { to: '/', label: t('nav.home') },
    { to: '/about', label: t('nav.about') },
    { to: '/worship', label: t('nav.worship') },
    { key: 'youth', dropdown: true },
    { to: '/bulletins', label: t('nav.bulletins') },
    { to: '/gallery', label: t('nav.gallery') },
    { to: '/notices', label: t('nav.notices') },
  ]

  const isYouthActive = location.pathname.startsWith('/youth')

  const linkClass = ({ isActive }) =>
    `text-xs font-medium transition-colors ${isActive ? 'text-indigo-600' : 'text-gray-600 hover:text-gray-900'}`

  const mobileLinkClass = ({ isActive }) =>
    `block rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
      isActive ? 'bg-indigo-50 text-indigo-600' : 'text-gray-700 hover:bg-gray-50'
    }`

  return (
    <header className={`sticky top-0 z-40 bg-white transition-shadow ${scrolled ? 'shadow-sm' : 'border-b border-gray-100'}`}>
      <div className="mx-auto flex h-14 max-w-6xl items-center px-4 sm:px-6">
        {/* Logo */}
        <NavLink to="/" className="flex shrink-0 items-center gap-2.5">
          {settings.logoURL ? (
            <img src={settings.logoURL} alt="logo" className="h-8 w-8 rounded-lg object-cover" />
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600">
              <CrossIcon />
            </div>
          )}
          <span className="whitespace-nowrap text-sm font-bold text-gray-900">{t('nav.churchName')}</span>
        </NavLink>

        {/* Guaranteed minimum gap between logo and nav */}
        <div className="min-w-6 flex-1" />

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1.5 xl:flex">
          {NAV_LINKS.map((l) =>
            l.dropdown ? (
              <div key="youth" className="relative group">
                <button
                  className={`flex items-center gap-1 text-xs font-medium transition-colors ${
                    isYouthActive ? 'text-indigo-600' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {t('nav.youth')}
                  <ChevronDownIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:rotate-180" />
                </button>
                <div className="invisible absolute left-1/2 top-full mt-2 w-44 -translate-x-1/2 overflow-hidden rounded-xl bg-white opacity-0 shadow-lg ring-1 ring-gray-100 transition-all duration-150 group-hover:visible group-hover:opacity-100">
                  {YOUTH_LINKS.map((d) => (
                    <NavLink
                      key={d.to}
                      to={d.to}
                      end={d.to === '/youth'}
                      className={({ isActive }) =>
                        `block px-4 py-2.5 text-sm transition-colors ${
                          isActive ? 'bg-violet-50 text-violet-600' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                        }`
                      }
                    >
                      {d.label}
                    </NavLink>
                  ))}
                </div>
              </div>
            ) : (
              <NavLink key={l.to} to={l.to} end={l.to === '/'} className={linkClass}>
                {l.label}
              </NavLink>
            )
          )}

          {/* Language switcher — separated from nav links by a fixed margin + divider */}
          <div className="ml-2 flex shrink-0 items-center gap-2 border-l border-gray-200 pl-3">
          <div className="flex items-center rounded-lg border border-gray-200 p-0.5">
            {LANGS.map((l) => (
              <button
                key={l.code}
                onClick={() => changeLang(l.code)}
                className={`rounded-md px-2 py-1 text-xs font-semibold transition-colors ${
                  lang === l.code ? 'bg-indigo-600 text-white' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
          </div>
        </nav>

        {/* Mobile/tablet hamburger */}
        <button
          onClick={() => setMenuOpen((o) => !o)}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-600 transition hover:bg-gray-100 xl:hidden"
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <XIcon /> : <MenuIcon />}
        </button>
      </div>

      {/* Mobile/tablet menu */}
      {menuOpen && (
        <div className="border-t border-gray-100 bg-white px-4 pb-4 pt-2 xl:hidden">
          <nav className="space-y-1">
            {NAV_LINKS.map((l) =>
              l.dropdown ? (
                <div key="youth">
              <button
                onClick={() => setYouthOpen((o) => !o)}
                className={`relative w-full rounded-lg px-4 py-3 text-center text-sm font-medium transition-colors ${
                  isYouthActive ? 'bg-violet-50 text-violet-600' : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                {t('nav.youth')}
                <ChevronDownIcon className={`absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 transition-transform duration-200 ${youthOpen ? 'rotate-180' : ''}`} />
              </button>
              {youthOpen && (
                <div className="ml-4 mt-1 space-y-0.5 border-l-2 border-violet-100 pl-4">
                  {YOUTH_LINKS.map((d) => (
                    <NavLink
                      key={d.to}
                      to={d.to}
                      end={d.to === '/youth'}
                      className={({ isActive }) =>
                        `block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                          isActive ? 'text-violet-600' : 'text-gray-600 hover:bg-gray-50'
                        }`
                      }
                    >
                      {d.label}
                    </NavLink>
                  ))}
                </div>
              )}
                </div>
              ) : (
                <NavLink key={l.to} to={l.to} end={l.to === '/'} className={mobileLinkClass}>
                  {l.label}
                </NavLink>
              )
            )}
          </nav>

          {/* Mobile language switcher */}
          <div className="mt-3 flex items-center gap-2 border-t border-gray-100 pt-3">
            <span className="text-xs text-gray-400">언어 / Sprache</span>
            <div className="flex items-center rounded-lg border border-gray-200 p-0.5">
              {LANGS.map((l) => (
                <button
                  key={l.code}
                  onClick={() => changeLang(l.code)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    lang === l.code ? 'bg-indigo-600 text-white' : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

function CrossIcon() {
  return (
    <svg className="h-4 w-4 text-white" viewBox="0 0 24 24" fill="currentColor">
      <path d="M11 2h2v8h8v2h-8v10h-2V12H3v-2h8V2z" />
    </svg>
  )
}
function ChevronDownIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
    </svg>
  )
}
function MenuIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  )
}
function XIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  )
}
