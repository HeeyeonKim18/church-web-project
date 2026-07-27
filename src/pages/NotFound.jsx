import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'

export default function NotFound() {
  const { lang } = useLanguage()
  const ko = lang === 'ko'

  return (
    <main className="flex min-h-[calc(100vh-7rem)] flex-col items-center justify-center px-4 py-20 text-center">
      <div className="pointer-events-none select-none text-[8rem] font-extrabold leading-none text-indigo-100 sm:text-[12rem]">
        404
      </div>
      <div className="-mt-4 space-y-3">
        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
          {ko ? '페이지를 찾을 수 없습니다' : 'Seite nicht gefunden'}
        </h1>
        <p className="text-sm leading-relaxed text-gray-500 sm:text-base">
          {ko
            ? '요청하신 페이지가 존재하지 않거나 이동되었습니다.'
            : 'Die angeforderte Seite existiert nicht oder wurde verschoben.'}
        </p>
      </div>
      <Link
        to="/"
        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-95"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
        {ko ? '홈으로 돌아가기' : 'Zur Startseite'}
      </Link>
    </main>
  )
}
