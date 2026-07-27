import { createContext, useContext, useState, useEffect } from 'react'
import { doc, onSnapshot } from 'firebase/firestore'
import { db } from '../firebaseConfig'

const SiteSettingsContext = createContext({ settings: {}, setSettings: () => {}, loading: true })

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState({ heroImageURL: null, logoURL: null })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'siteSettings', 'main'),
      (snap) => {
        if (snap.exists()) setSettings(snap.data())
        setLoading(false)
      },
      (err) => {
        console.error('[SiteSettings] Firestore read failed:', err.code, err.message)
        setLoading(false)
      }
    )
    return unsub
  }, [])

  useEffect(() => {
    if (!settings.logoURL) return
    let link = document.querySelector("link[rel~='icon']")
    if (!link) {
      link = document.createElement('link')
      link.rel = 'icon'
      document.head.appendChild(link)
    }
    link.type = 'image/png'
    link.href = settings.logoURL
  }, [settings.logoURL])

  return (
    <SiteSettingsContext.Provider value={{ settings, setSettings, loading }}>
      {children}
    </SiteSettingsContext.Provider>
  )
}

export const useSiteSettings = () => useContext(SiteSettingsContext)
