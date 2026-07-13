import { createContext, useContext, useState, useEffect } from 'react'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '../firebaseConfig'

const SiteSettingsContext = createContext({ settings: {}, setSettings: () => {}, loading: true })

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState({ heroImageURL: null, logoURL: null })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getDoc(doc(db, 'siteSettings', 'main'))
      .then((snap) => { if (snap.exists()) setSettings(snap.data()) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <SiteSettingsContext.Provider value={{ settings, setSettings, loading }}>
      {children}
    </SiteSettingsContext.Provider>
  )
}

export const useSiteSettings = () => useContext(SiteSettingsContext)
