import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'

export default function Footer() {
  const { t, lang } = useLanguage()
  const ko = lang === 'ko'
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-gray-100 bg-white px-4 py-8">
      <div className="mx-auto max-w-4xl text-center">
        <p className="text-xs text-gray-400">
          {t('home.footer').replace('{year}', year)}
        </p>

        {/* Primary links */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs">
          <Link to="/impressum" className="text-gray-500 transition hover:text-indigo-600">
            Impressum
          </Link>
          <span className="text-gray-200">|</span>
          <Link to="/datenschutz" className="text-gray-500 transition hover:text-indigo-600">
            {ko ? '개인정보처리방침' : 'Datenschutz'}
          </Link>
          <span className="text-gray-200">|</span>
          <Link to="/offering" className="text-gray-500 transition hover:text-indigo-600">
            {t('nav.offering')}
          </Link>
        </div>

        {/* Admin link — visually subdued */}
        <div className="mt-2">
          <Link to="/admin" className="text-[11px] text-gray-300 transition hover:text-gray-400">
            {t('nav.admin')}
          </Link>
        </div>
      </div>
    </footer>
  )
}
