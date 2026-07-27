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
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const NAV_LINKS = [
    { to: '/', label: t('nav.home') },
    { to: '/about', label: t('nav.about') },
    { to: '/worship', label: t('nav.worship') },
    { to: '/youth', label: t('nav.youth') },
    { to: '/bulletins', label: t('nav.bulletins') },
    { to: '/gallery', label: t('nav.gallery') },
    { to: '/notices', label: t('nav.notices') },
  ]

  const ko = lang === 'ko'

  const linkClass = ({ isActive }) =>
    `whitespace-nowrap rounded-md py-1 font-medium transition-colors ${
      ko ? 'px-2.5 text-xs' : 'px-1.5 text-[11px]'
    } ${isActive ? 'bg-indigo-50 text-indigo-600' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`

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
            <img src={settings.logoURL} alt={t('nav.churchName') + ' 로고'} className="h-8 w-8 rounded-lg object-cover" />
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600">
              <CrossIcon />
            </div>
          )}
          <span className="line-clamp-2 max-w-[130px] text-xs font-bold leading-tight text-gray-900 xl:max-w-[170px]">{t('nav.churchName')}</span>
        </NavLink>

        {/* Desktop nav — flex-1 fills remaining space and right-aligns items */}
        <nav className={`hidden flex-1 items-center justify-end xl:flex ${ko ? 'gap-2' : 'gap-0.5'}`}>
          {NAV_LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={linkClass}>
              {l.label}
            </NavLink>
          ))}

          {/* Language switcher */}
          <div className="ml-2 flex shrink-0 items-center border-l border-gray-200 pl-3">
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

        {/* Mobile/tablet hamburger — ml-auto pushes it right when desktop nav is hidden */}
        <button
          onClick={() => setMenuOpen((o) => !o)}
          className="ml-auto flex h-9 w-9 items-center justify-center rounded-lg text-gray-600 transition hover:bg-gray-100 xl:hidden"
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
            {NAV_LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === '/'} className={mobileLinkClass}>
                {l.label}
              </NavLink>
            ))}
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
