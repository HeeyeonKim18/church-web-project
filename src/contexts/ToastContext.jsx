import { createContext, useContext, useState, useCallback } from 'react'

const ToastCtx = createContext(null)

let _id = 0

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const toast = useCallback((message, type = 'success', duration = 3000) => {
    const id = ++_id
    setToasts(p => [...p, { id, message, type }])
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), duration)
  }, [])

  const dismiss = useCallback((id) => setToasts(p => p.filter(t => t.id !== id)), [])

  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div
        role="region"
        aria-live="polite"
        aria-label="알림"
        className="pointer-events-none fixed bottom-6 left-1/2 z-[9999] flex -translate-x-1/2 flex-col items-center gap-2"
      >
        {toasts.map(t => (
          <div
            key={t.id}
            className={`pointer-events-auto flex min-w-[220px] items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium shadow-lg ring-1 animate-in fade-in slide-in-from-bottom-2 duration-200 ${
              t.type === 'success'
                ? 'bg-gray-900 text-white ring-gray-700'
                : 'bg-amber-500 text-white ring-amber-400'
            }`}
          >
            {t.type === 'success' ? <CheckIcon /> : <InfoIcon />}
            <span className="flex-1">{message}</span>
            <button
              onClick={() => dismiss(t.id)}
              aria-label="닫기"
              className="ml-1 rounded-full p-0.5 opacity-60 transition hover:opacity-100"
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}

export const useToast = () => useContext(ToastCtx)

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-green-400" fill="none" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  )
}
function InfoIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  )
}
