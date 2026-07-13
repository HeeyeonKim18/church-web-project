import { createContext, useContext, useState } from 'react'
import { translations } from './translations'

const LanguageContext = createContext(null)

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(
    () => localStorage.getItem('lang') || 'ko',
  )

  const changeLang = (l) => {
    localStorage.setItem('lang', l)
    setLang(l)
  }

  // Resolves a dot-notation key against the current locale, e.g. t('nav.home')
  const t = (key) => {
    const keys = key.split('.')
    let val = translations[lang]
    for (const k of keys) {
      val = val?.[k]
      if (val === undefined) return key
    }
    return val
  }

  // Translates a category display label; the stored value is always the English key
  const tCat = (col, key) => translations[lang]?.categories?.[col]?.[key] ?? key

  return (
    <LanguageContext.Provider value={{ lang, changeLang, t, tCat }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
