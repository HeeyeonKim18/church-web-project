import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { LanguageProvider } from './i18n/LanguageContext.jsx'
import { AuthProvider } from './auth/AuthContext.jsx'
import { SiteSettingsProvider } from './contexts/SiteSettingsContext.jsx'
import { ToastProvider } from './contexts/ToastContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LanguageProvider>
      <AuthProvider>
        <SiteSettingsProvider>
          <ToastProvider>
            <App />
          </ToastProvider>
        </SiteSettingsProvider>
      </AuthProvider>
    </LanguageProvider>
  </StrictMode>,
)
