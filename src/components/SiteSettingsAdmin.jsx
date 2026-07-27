import { useState, useRef } from 'react'
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage'
import { doc, setDoc } from 'firebase/firestore'
import { db, storage } from '../firebaseConfig'
import { useLanguage } from '../i18n/LanguageContext'
import { useSiteSettings } from '../contexts/SiteSettingsContext'
import { compressImage } from '../utils/compressImage'

const SLOTS = [
  {
    key: 'heroImageURL',
    storageKey: 'hero',
    labelKey: 'heroLabel',
    noteKey: 'heroNote',
    changeKey: 'heroChange',
    uploadKey: 'heroUpload',
    accept: '.jpg,.jpeg,.png,.webp',
    compress: { maxSide: 1920, quality: 0.85 },
    aspect: 'aspect-[16/5]',
    placeholder: <HeroPlaceholder />,
  },
  {
    key: 'logoURL',
    storageKey: 'logo',
    labelKey: 'logoLabel',
    noteKey: 'logoNote',
    changeKey: 'logoChange',
    uploadKey: 'logoUpload',
    accept: '.png,.jpg,.jpeg,.webp,.svg',
    compress: { maxSide: 512, quality: 0.92 },
    aspect: 'aspect-square max-w-[120px]',
    placeholder: <LogoPlaceholder />,
  },
]

export default function SiteSettingsAdmin() {
  const { t } = useLanguage()
  const { settings, setSettings } = useSiteSettings()
  const a = (key) => t(`admin.${key}`)

  return (
    <div className="mx-auto max-w-xl">
      <div className="rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
        <div className="border-b border-gray-100 px-6 py-5">
          <h2 className="text-xl font-semibold text-gray-900">{a('settingsTitle')}</h2>
        </div>
        <div className="divide-y divide-gray-50 px-6 py-2">
          {SLOTS.map((slot) => (
            <SlotUploader
              key={slot.key}
              slot={slot}
              currentURL={settings[slot.key]}
              onSaved={(url) => setSettings((prev) => ({ ...prev, [slot.key]: url }))}
              t={a}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

function SlotUploader({ slot, currentURL, onSaved, t }) {
  const [status, setStatus] = useState('idle') // idle | compressing | uploading | success | error
  const [progress, setProgress] = useState(0)
  const [preview, setPreview] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')
  const inputRef = useRef(null)

  const handleFile = async (file) => {
    if (!file) return
    setStatus('compressing')
    setErrorMsg('')
    setPreview(null)

    try {
      const result = await compressImage(file, slot.compress)
      setPreview(URL.createObjectURL(result.file))

      setStatus('uploading')
      setProgress(0)

      const ext = result.file.name.split('.').pop()
      const storageRef = ref(storage, `siteSettings/${slot.storageKey}.${ext}`)
      const task = uploadBytesResumable(storageRef, result.file)

      await new Promise((resolve, reject) =>
        task.on('state_changed', (snap) => setProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100)), reject, resolve)
      )

      const url = await getDownloadURL(task.snapshot.ref)
      await setDoc(doc(db, 'siteSettings', 'main'), { [slot.key]: url }, { merge: true })

      onSaved(url)
      setStatus('success')
    } catch (err) {
      setErrorMsg(err.message || 'Failed')
      setStatus('error')
    }
  }

  const displayURL = preview ?? currentURL

  return (
    <div className="py-6">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-gray-800">{t(slot.labelKey)}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-amber-600 bg-amber-50 border border-amber-100 rounded-lg px-2.5 py-1.5 mt-1.5">
            💡 {t(slot.noteKey)}
          </p>
        </div>
      </div>

      {/* Preview */}
      <div
        className={`overflow-hidden rounded-xl bg-gray-100 ring-1 ring-gray-200 ${slot.aspect}`}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
      >
        {displayURL ? (
          <img src={displayURL} alt={slot.label ?? '미리보기'} className="h-full w-full object-cover" />
        ) : (
          slot.placeholder
        )}
      </div>
      <input ref={inputRef} type="file" accept={slot.accept} className="sr-only" onChange={(e) => handleFile(e.target.files[0])} />

      {/* Progress */}
      {status === 'uploading' && (
        <div className="mt-3">
          <div className="mb-1 flex justify-between text-xs text-gray-500">
            <span>{t('uploadingLabel')}</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
            <div className="h-full rounded-full bg-indigo-600 transition-all duration-200" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}
      {status === 'compressing' && (
        <p className="mt-2 text-xs text-indigo-600">이미지 압축 중… / Komprimierung…</p>
      )}
      {status === 'success' && (
        <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-green-600">
          <CheckIcon /> {t('settingsSuccess')}
        </p>
      )}
      {status === 'error' && (
        <p className="mt-2 text-xs text-red-600">{errorMsg || t('settingsError')}</p>
      )}

      {/* Button */}
      <button
        onClick={() => inputRef.current?.click()}
        disabled={status === 'compressing' || status === 'uploading'}
        className="mt-3 rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {status === 'compressing' || status === 'uploading'
          ? t('settingsSaving')
          : currentURL
          ? t(slot.changeKey)
          : t(slot.uploadKey)}
      </button>
    </div>
  )
}

function HeroPlaceholder() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-gray-300">
      <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
      </svg>
      <p className="text-xs text-gray-400">1920 × 600 px</p>
    </div>
  )
}

function LogoPlaceholder() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-gray-300">
      <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
      </svg>
      <p className="text-xs text-gray-400">256 × 256 px</p>
    </div>
  )
}

function CheckIcon() {
  return (
    <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  )
}
