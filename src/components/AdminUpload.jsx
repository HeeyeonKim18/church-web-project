import { useState, useRef } from 'react'
import { ref, uploadBytes, uploadBytesResumable, getDownloadURL } from 'firebase/storage'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'
import { db, storage } from '../firebaseConfig'
import { useLanguage } from '../i18n/LanguageContext'
import { useAuth } from '../auth/AuthContext'
import ChangePasswordModal from './ChangePasswordModal'
import SiteSettingsAdmin from './SiteSettingsAdmin'
import ChurchInfoAdmin from './ChurchInfoAdmin'
import ContentManager from './ContentManager'
import AccountManager from './AccountManager'
import { compressImage } from '../utils/compressImage'

// ─── constants ────────────────────────────────────────────────────────────────

const CATEGORY_KEYS = {
  notices: ['General', 'Event', 'Urgent'],
}

const ACCEPT = {
  bulletins: '.pdf,.doc,.docx,.png,.jpg,.jpeg,.webp',
  gallery:   '.png,.jpg,.jpeg,.webp,.gif,.svg',
}

const COMPRESS_OPTIONS = {
  bulletins: { maxSide: 1200, quality: 0.85 },
  gallery:   { maxSide: 1920, quality: 0.82 },
}

const MULTI_SECTIONS = new Set(['gallery'])

const TEXT_COLLECTIONS = new Set(['notices'])

const SIDEBAR_GROUPS = [
  {
    label: { ko: '콘텐츠', de: 'Inhalt' },
    items: [
      { key: 'bulletins',   label: { ko: '주보',      de: 'Gemeindeblatt'  }, icon: <DocumentIcon /> },
      { key: 'gallery',     label: { ko: '갤러리',    de: 'Galerie'         }, icon: <PhotoIcon />    },
      { key: 'notices',     label: { ko: '공지사항',  de: 'Ankündigungen'  }, icon: <BellIcon />     },
    ],
  },
  {
    label: { ko: '설정', de: 'Einstellungen' },
    items: [
      { key: 'settings',    label: { ko: '사이트 설정', de: 'Website'      }, icon: <CogIcon />      },
      { key: 'churchInfo',  label: { ko: '교회 정보',   de: 'Kircheninfo'  }, icon: <InfoIcon />     },
    ],
  },
]

const SUPER_ADMIN_GROUP = {
  label: { ko: '계정 관리', de: 'Konten' },
  items: [
    { key: 'accounts', label: { ko: '부관리자 계정', de: 'Unteradmins' }, icon: <UsersIcon /> },
  ],
}

const SECTION_SUBTITLES = {
  bulletins:  { ko: '주보 파일을 업로드하세요.',              de: 'Gemeindeblatt-Dateien hochladen.' },
  gallery:    { ko: '교회 사진을 업로드하세요.',               de: 'Kirchenfotos hochladen.'         },
  notices:    { ko: '새 공지사항을 작성하세요.',               de: 'Neue Ankündigung verfassen.'     },
  settings:   { ko: '홈 배경 사진과 교회 로고를 설정하세요.',  de: 'Hintergrundbild und Logo konfigurieren.' },
  churchInfo: { ko: '표어, 교회 소개, 예배 시간을 편집하세요.', de: 'Motto, Vorstellung und Gottesdienstzeiten bearbeiten.' },
  accounts:   { ko: '부관리자 계정을 생성하고 관리합니다.',    de: 'Unteradmin-Konten verwalten.' },
}

const ALL_ITEMS = SIDEBAR_GROUPS.flatMap((g) => g.items)

// ─── component ────────────────────────────────────────────────────────────────

export default function AdminUpload() {
  const { t, tCat, lang } = useLanguage()
  const { currentUser, logout, isSuperAdmin } = useAuth()
  const a = (key) => t(`admin.${key}`)

  const visibleGroups = isSuperAdmin
    ? [...SIDEBAR_GROUPS, SUPER_ADMIN_GROUP]
    : SIDEBAR_GROUPS
  const allVisibleItems = visibleGroups.flatMap((g) => g.items)

  const [changePwOpen, setChangePwOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('bulletins')
  const [view, setView] = useState('upload') // 'upload' | 'manage'

  // form state
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState(CATEGORY_KEYS.bulletins?.[0] ?? '')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [compressing, setCompressing] = useState(false)
  const [compressionInfo, setCompressionInfo] = useState(null)
  const [multiFiles, setMultiFiles] = useState([]) // [{id, compressed, preview, baseName}]
  const [multiProgress, setMultiProgress] = useState({ done: 0, total: 0 })
  const [noticeContent, setNoticeContent] = useState('')
  const [isPinned, setIsPinned] = useState(false)
  const [noticeAttachFiles, setNoticeAttachFiles] = useState([])
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState('idle')
  const [errorMsg, setErrorMsg] = useState('')

  const fileInputRef = useRef(null)
  const attachFileInputRef = useRef(null)
  const dropRef = useRef(null)

  // helpers
  const labelOf = (item) => item.label[lang] ?? item.label.ko
  const groupLabelOf = (g) => g.label[lang] ?? g.label.ko
  const subtitle = (key) => SECTION_SUBTITLES[key]?.[lang] ?? SECTION_SUBTITLES[key]?.ko ?? ''

  const handleSectionChange = (key) => {
    setActiveSection(key)
    setView('upload')
    setTitle('')
    setCategory(CATEGORY_KEYS[key]?.[0] ?? '')
    setFile(null)
    setPreview(null)
    setCompressing(false)
    setCompressionInfo(null)
    setMultiFiles([])
    setMultiProgress({ done: 0, total: 0 })
    setNoticeContent('')
    setIsPinned(false)
    setNoticeAttachFiles([])
    setProgress(0)
    setStatus('idle')
    setErrorMsg('')
    if (fileInputRef.current) fileInputRef.current.value = ''
    if (attachFileInputRef.current) attachFileInputRef.current.value = ''
  }

  const processFile = async (f) => {
    if (!f) return
    setCompressing(true)
    setCompressionInfo(null)
    setFile(null)
    setPreview(null)
    const result = await compressImage(f, COMPRESS_OPTIONS[activeSection] ?? COMPRESS_OPTIONS.gallery)
    setFile(result.file)
    setCompressionInfo({ originalSize: result.originalSize, compressedSize: result.compressedSize, saved: result.saved })
    setPreview(result.file.type.startsWith('image/') ? URL.createObjectURL(result.file) : null)
    setCompressing(false)
  }

  const processMultiFiles = async (rawFiles) => {
    if (!rawFiles.length) return
    setCompressing(true)
    setMultiFiles([])
    const opts = COMPRESS_OPTIONS[activeSection] ?? COMPRESS_OPTIONS.gallery
    const results = await Promise.all(
      Array.from(rawFiles).map(async (f) => {
        const r = await compressImage(f, opts)
        return {
          id: Math.random().toString(36).slice(2),
          compressed: r.file,
          preview: r.file.type.startsWith('image/') ? URL.createObjectURL(r.file) : null,
          baseName: f.name.replace(/\.[^.]+$/, '').replace(/[_\-]+/g, ' ').trim(),
        }
      })
    )
    setMultiFiles(results)
    setCompressing(false)
  }

  const handleFileChange = (e) => {
    if (MULTI_SECTIONS.has(activeSection)) processMultiFiles(e.target.files)
    else processFile(e.target.files[0])
  }
  const handleDrop = (e) => {
    e.preventDefault()
    dropRef.current?.classList.remove('border-indigo-500', 'bg-indigo-50')
    if (MULTI_SECTIONS.has(activeSection)) processMultiFiles(e.dataTransfer.files)
    else processFile(e.dataTransfer.files[0])
  }
  const handleDragOver = (e) => {
    e.preventDefault()
    dropRef.current?.classList.add('border-indigo-500', 'bg-indigo-50')
  }
  const handleDragLeave = () => dropRef.current?.classList.remove('border-indigo-500', 'bg-indigo-50')

  const reset = () => {
    setTitle('')
    setCategory(CATEGORY_KEYS[activeSection]?.[0] ?? '')
    setFile(null)
    setPreview(null)
    setCompressing(false)
    setCompressionInfo(null)
    setMultiFiles([])
    setMultiProgress({ done: 0, total: 0 })
    setNoticeContent('')
    setIsPinned(false)
    setNoticeAttachFiles([])
    setProgress(0)
    setStatus('idle')
    setErrorMsg('')
    if (fileInputRef.current) fileInputRef.current.value = ''
    if (attachFileInputRef.current) attachFileInputRef.current.value = ''
  }

  const handleAttachFiles = (rawFiles) => {
    const MAX = 10 * 1024 * 1024
    const valid = []
    for (const f of rawFiles) {
      if (f.size > MAX) {
        alert(`"${f.name}" 파일이 10MB를 초과합니다.`)
      } else {
        valid.push(f)
      }
    }
    setNoticeAttachFiles((prev) => [...prev, ...valid])
    if (attachFileInputRef.current) attachFileInputRef.current.value = ''
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const isMulti = MULTI_SECTIONS.has(activeSection)
    if (!isMulti && !title.trim()) return
    if (TEXT_COLLECTIONS.has(activeSection) && !noticeContent.trim()) return
    if (!TEXT_COLLECTIONS.has(activeSection) && !isMulti && !file) return
    if (isMulti && multiFiles.length === 0) return

    setStatus('uploading')
    setProgress(0)
    setErrorMsg('')

    try {
      if (TEXT_COLLECTIONS.has(activeSection)) {
        const uploadedAttachments = []
        for (let i = 0; i < noticeAttachFiles.length; i++) {
          const f = noticeAttachFiles[i]
          const safeName = f.name.replace(/\s+/g, '_')
          const storageRef = ref(storage, `notices/${Date.now()}_${safeName}`)
          const result = await uploadBytes(storageRef, f)
          const fileUrl = await getDownloadURL(result.ref)
          uploadedAttachments.push({ fileName: f.name, fileUrl })
          setProgress(Math.round(((i + 1) / noticeAttachFiles.length) * 100))
        }
        await addDoc(collection(db, activeSection), {
          title: title.trim(), content: noticeContent.trim(), category, isPinned,
          ...(uploadedAttachments.length > 0 && { attachments: uploadedAttachments }),
          timestamp: serverTimestamp(),
        })
      } else if (isMulti) {
        setMultiProgress({ done: 0, total: multiFiles.length })
        const prefix = title.trim()
        const albumId = `album_${Date.now()}`
        const albumTitle = prefix || new Date().toLocaleDateString(lang === 'ko' ? 'ko-KR' : 'de-DE', { year: 'numeric', month: 'long', day: 'numeric' })
        for (let i = 0; i < multiFiles.length; i++) {
          const mf = multiFiles[i]
          const ext = mf.compressed.name.split('.').pop()
          const slug = (prefix || mf.baseName).replace(/\s+/g, '_')
          const filename = `${Date.now()}_${slug}_${i}.${ext}`
          const storageRef = ref(storage, `${activeSection}/${filename}`)
          const uploadTask = uploadBytesResumable(storageRef, mf.compressed)
          await new Promise((resolve, reject) =>
            uploadTask.on('state_changed', null, reject, resolve)
          )
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref)
          await addDoc(collection(db, activeSection), {
            title: mf.baseName, albumId, albumTitle, downloadURL,
            fileName: filename, fileType: mf.compressed.type, fileSize: mf.compressed.size,
            timestamp: serverTimestamp(),
          })
          setMultiProgress({ done: i + 1, total: multiFiles.length })
        }
      } else {
        const ext = file.name.split('.').pop()
        const filename = `${title.trim().replace(/\s+/g, '_')}.${ext}`
        const storageRef = ref(storage, `${activeSection}/${filename}`)
        const uploadTask = uploadBytesResumable(storageRef, file)
        await new Promise((resolve, reject) =>
          uploadTask.on('state_changed',
            (snap) => setProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100)),
            reject, resolve)
        )
        const downloadURL = await getDownloadURL(uploadTask.snapshot.ref)
        await addDoc(collection(db, activeSection), {
          title: title.trim(), category, downloadURL,
          fileName: filename,
          storagePath: `${activeSection}/${filename}`,
          fileType: file.type, fileSize: file.size,
          timestamp: serverTimestamp(),
        })
      }
      setStatus('success')
    } catch (err) {
      setErrorMsg(err.message || 'Upload failed.')
      setStatus('error')
    }
  }

  const activeItem = allVisibleItems.find((i) => i.key === activeSection)
  const isSettings = activeSection === 'settings'
  const isChurchInfo = activeSection === 'churchInfo'
  const isAccounts = activeSection === 'accounts'

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">

      {/* ── Top header ─────────────────────────────────────── */}
      <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-gray-100 bg-white px-4 lg:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600">
            <CrossIcon />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900">관리자 패널</p>
            {currentUser?.email && (
              <p className="hidden text-xs text-gray-400 sm:block">{currentUser.email}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setChangePwOpen(true)}
            className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
          >
            {t('changePw.button')}
          </button>
          <button
            onClick={logout}
            className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            {a('logout')}
          </button>
        </div>
      </header>


<div className="flex flex-1">

        {/* ── Sidebar (desktop) ──────────────────────────────── */}
        <aside className="hidden w-56 shrink-0 border-r border-gray-100 bg-white lg:block">
          <nav className="sticky top-14 max-h-[calc(100vh-3.5rem)] overflow-y-auto p-3 pt-4">
            {visibleGroups.map((group) => (
              <div key={group.label.ko} className="mb-5">
                <p className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-widest text-gray-400">
                  {groupLabelOf(group)}
                </p>
                {group.items.map((item) => {
                  const active = activeSection === item.key
                  return (
                    <button
                      key={item.key}
                      onClick={() => handleSectionChange(item.key)}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                        active
                          ? 'bg-indigo-50 font-semibold text-indigo-600'
                          : 'font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <span className={`h-4 w-4 shrink-0 ${active ? 'text-indigo-500' : 'text-gray-400'}`}>
                        {item.icon}
                      </span>
                      {labelOf(item)}
                    </button>
                  )
                })}
              </div>
            ))}
          </nav>
        </aside>

        {/* ── Main content ──────────────────────────────────── */}
        <div className="flex min-w-0 flex-1 flex-col">

          {/* Mobile tab strip */}
          <div className="flex gap-1.5 overflow-x-auto border-b border-gray-100 bg-white px-4 py-2.5 lg:hidden">
            {allVisibleItems.map((item) => (
              <button
                key={item.key}
                onClick={() => handleSectionChange(item.key)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeSection === item.key
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <span className="h-3.5 w-3.5 shrink-0">{item.icon}</span>
                {labelOf(item)}
              </button>
            ))}
          </div>

          {/* Content area */}
          <div className="flex-1 p-4 sm:p-6 lg:p-8">

            {/* Section header */}
            <div className="mb-6 flex items-start gap-3">
              {activeItem && (
                <div className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  isSettings || isChurchInfo ? 'bg-gray-100 text-gray-500' : 'bg-indigo-50 text-indigo-600'
                }`}>
                  <span className="h-5 w-5">{activeItem.icon}</span>
                </div>
              )}
              <div className="flex-1">
                <h1 className="text-lg font-bold text-gray-900">{activeItem ? labelOf(activeItem) : ''}</h1>
                <p className="mt-0.5 text-sm text-gray-500">{subtitle(activeSection)}</p>
              </div>
            </div>

            {/* ── View tabs (upload sections only) ── */}
            {!isSettings && !isChurchInfo && !isAccounts && (
              <div className="mb-6 flex gap-1 rounded-xl bg-gray-100 p-1 w-fit">
                {[
                  { key: 'upload', label: '새로 추가' },
                  { key: 'manage', label: '목록 관리' },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setView(tab.key)}
                    className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition-all ${
                      view === tab.key
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            {/* ── Settings ── */}
            {isSettings && <SiteSettingsAdmin />}

            {/* ── Church Info ── */}
            {isChurchInfo && <ChurchInfoAdmin />}

            {/* ── Accounts (Super Admin only) ── */}
            {isAccounts && <AccountManager />}

            {/* ── Content manager ── */}
            {!isSettings && !isChurchInfo && !isAccounts && view === 'manage' && (
              <ContentManager section={activeSection} />
            )}

            {/* ── Upload form ── */}
            {!isSettings && !isChurchInfo && !isAccounts && view === 'upload' && (
              <div className="mx-auto max-w-xl">
                <div className="rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
                  <form onSubmit={handleSubmit} className="space-y-5 px-6 py-6">

                    {/* Title */}
                    <div>
                      <label htmlFor="title" className="mb-1.5 block text-sm font-medium text-gray-700">
                        {a('titleLabel')}
                        {MULTI_SECTIONS.has(activeSection)
                          ? <span className="ml-1 font-normal text-gray-400">(선택 — 없으면 파일명 사용)</span>
                          : <span className="text-red-400"> *</span>
                        }
                      </label>
                      <input
                        id="title"
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder={MULTI_SECTIONS.has(activeSection) ? '앨범 이름 (여러 장이면 자동 번호 부여)' : a('titlePlaceholder')}
                        required={!MULTI_SECTIONS.has(activeSection)}
                        className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>

                    {/* Category — only for sections that use it */}
                    {CATEGORY_KEYS[activeSection]?.length > 0 && (
                      <div>
                        <label htmlFor="category" className="mb-1.5 block text-sm font-medium text-gray-700">
                          {a('categoryLabel')}
                        </label>
                        <select
                          id="category"
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                        >
                          {CATEGORY_KEYS[activeSection].map((key) => (
                            <option key={key} value={key}>{tCat(activeSection, key)}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Text form (notices / youthEvents) */}
                    {TEXT_COLLECTIONS.has(activeSection) ? (
                      <>
                        <div>
                          <label htmlFor="noticeContent" className="mb-1.5 block text-sm font-medium text-gray-700">
                            {a('noticeContentLabel')} <span className="text-red-400">*</span>
                          </label>
                          <textarea
                            id="noticeContent"
                            rows={6}
                            value={noticeContent}
                            onChange={(e) => setNoticeContent(e.target.value)}
                            placeholder={a('noticeContentPlaceholder')}
                            required
                            className="w-full resize-y rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                          />
                        </div>
                        {/* Attachments */}
                        <div>
                          <div className="mb-2 flex items-center justify-between">
                            <p className="text-sm font-medium text-gray-700">
                              첨부파일 <span className="font-normal text-gray-400">(선택)</span>
                            </p>
                            <button
                              type="button"
                              onClick={() => attachFileInputRef.current?.click()}
                              className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                            >
                              <PaperclipAdminIcon />
                              파일 추가
                            </button>
                            <input
                              ref={attachFileInputRef}
                              type="file"
                              multiple
                              accept=".pdf,.doc,.docx,.xls,.xlsx,.hwp,.png,.jpg,.jpeg"
                              className="sr-only"
                              onChange={(e) => handleAttachFiles(Array.from(e.target.files))}
                            />
                          </div>
                          {noticeAttachFiles.length > 0 ? (
                            <ul className="space-y-2">
                              {noticeAttachFiles.map((f, i) => (
                                <li key={i} className="flex items-center gap-3 rounded-xl bg-gray-50 px-4 py-3 ring-1 ring-gray-100">
                                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                                    <PaperclipAdminIcon />
                                  </div>
                                  <span className="min-w-0 flex-1 truncate text-sm text-gray-700">{f.name}</span>
                                  <span className="shrink-0 text-xs text-gray-400">{formatBytes(f.size)}</span>
                                  <button
                                    type="button"
                                    aria-label={`${f.name} 파일 삭제`}
                                    onClick={() => setNoticeAttachFiles((prev) => prev.filter((_, idx) => idx !== i))}
                                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-gray-300 transition hover:bg-red-50 hover:text-red-400"
                                  >
                                    <XSmallIcon />
                                  </button>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <div className="rounded-xl border-2 border-dashed border-gray-200 px-4 py-3 text-center">
                              <p className="text-xs text-gray-400">PDF, Word, Excel, HWP, 이미지 · 파일당 최대 10MB</p>
                            </div>
                          )}
                        </div>

                        <label className="flex cursor-pointer items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={isPinned}
                            onChange={(e) => setIsPinned(e.target.checked)}
                            className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                          />
                          <span className="text-sm text-gray-700">{a('noticePinnedLabel')}</span>
                        </label>
                      </>
                    ) : (
                      /* File drop zone */
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-gray-700">
                          {a('fileLabel')} <span className="text-red-400">*</span>
                        </label>
                        <div
                          ref={dropRef}
                          onDrop={handleDrop}
                          onDragOver={handleDragOver}
                          onDragLeave={handleDragLeave}
                          onClick={() => !compressing && fileInputRef.current?.click()}
                          className={`relative rounded-xl border-2 border-dashed bg-gray-50 p-6 text-center transition ${
                            compressing ? 'cursor-wait border-indigo-300' : 'cursor-pointer border-gray-200 hover:border-indigo-400 hover:bg-indigo-50/40'
                          }`}
                        >
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept={ACCEPT[activeSection]}
                            multiple={MULTI_SECTIONS.has(activeSection)}
                            onChange={handleFileChange}
                            className="sr-only"
                            disabled={compressing}
                          />
                          {compressing && (
                            <div className="flex flex-col items-center gap-3 py-4">
                              <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
                              <p className="text-sm font-medium text-indigo-600">이미지 압축 중… / Komprimierung…</p>
                            </div>
                          )}
                          {/* Multi-file grid preview */}
                          {!compressing && MULTI_SECTIONS.has(activeSection) && multiFiles.length > 0 && (
                            <div>
                              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                                {multiFiles.map((mf) => (
                                  <div key={mf.id} className="group relative aspect-square overflow-hidden rounded-lg bg-gray-100 ring-1 ring-gray-200">
                                    {mf.preview
                                      ? <img src={mf.preview} alt="업로드 미리보기" className="h-full w-full object-cover" />
                                      : <div className="flex h-full items-center justify-center text-gray-400"><FileIcon /></div>
                                    }
                                    <button
                                      type="button"
                                      aria-label="사진 삭제"
                                      onClick={(ev) => { ev.stopPropagation(); setMultiFiles((f) => f.filter((x) => x.id !== mf.id)) }}
                                      className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition group-hover:opacity-100"
                                    >
                                      <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" d="M6 18L18 6M6 6l12 12"/></svg>
                                    </button>
                                  </div>
                                ))}
                                {/* Add more button */}
                                <button
                                  type="button"
                                  aria-label="사진 추가"
                                  onClick={(ev) => { ev.stopPropagation(); fileInputRef.current?.click() }}
                                  className="flex aspect-square items-center justify-center rounded-lg border-2 border-dashed border-gray-200 text-gray-400 hover:border-indigo-400 hover:text-indigo-500"
                                >
                                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" d="M12 4v16m8-8H4"/></svg>
                                </button>
                              </div>
                              <p className="mt-2 text-center text-xs text-gray-400">{multiFiles.length}장 선택됨 · 클릭하여 추가</p>
                              <div className="mt-2 flex items-start gap-1.5 rounded-lg bg-amber-50 px-3 py-2 ring-1 ring-amber-100">
                                <svg className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg>
                                <p className="text-left text-xs text-amber-700">
                                  <span className="font-semibold">첫 번째 사진이 앨범 대표 썸네일로 사용됩니다.</span>
                                  {' '}목록에 보여질 사진을 맨 앞에 배치하세요.
                                </p>
                              </div>
                            </div>
                          )}
                          {/* Single file preview */}
                          {!compressing && !MULTI_SECTIONS.has(activeSection) && file && (
                            <div className="flex flex-col items-center gap-3">
                              {file.type.startsWith('image/') && preview ? (
                                <img src={preview} alt="preview" className="h-36 w-36 rounded-xl object-cover ring-1 ring-gray-200 sm:h-44 sm:w-44" />
                              ) : (
                                <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                                  <span className="h-8 w-8"><FileIcon /></span>
                                </div>
                              )}
                              <div className="space-y-1 text-center">
                                <p className="text-sm font-medium text-gray-700">{file.name}</p>
                                <p className="text-xs text-gray-400">{formatBytes(file.size)}</p>
                                {compressionInfo?.saved && (
                                  <div className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 ring-1 ring-green-200">
                                    <SparkleIcon />
                                    <span className="text-xs font-medium text-green-700">
                                      {formatBytes(compressionInfo.originalSize)} → {formatBytes(compressionInfo.compressedSize)}
                                      {' '}<span className="font-bold">({Math.round((1 - compressionInfo.compressedSize / compressionInfo.originalSize) * 100)}% 절약)</span>
                                    </span>
                                  </div>
                                )}
                                {compressionInfo && !compressionInfo.saved && file.type.startsWith('image/') && (
                                  <p className="text-xs text-gray-400">이미 최적화된 파일입니다</p>
                                )}
                              </div>
                              <span className="text-xs text-indigo-500 underline">{a('changeFile')}</span>
                            </div>
                          )}
                          {!compressing && (MULTI_SECTIONS.has(activeSection) ? multiFiles.length === 0 : !file) && (
                            <div className="flex flex-col items-center gap-2 py-4">
                              <span className="h-10 w-10 text-gray-300"><UploadIcon /></span>
                              <p className="text-sm font-medium text-gray-700">
                                {a('dropText')}{' '}
                                <span className="text-indigo-600 underline">{a('dropBrowse')}</span>
                              </p>
                              {MULTI_SECTIONS.has(activeSection) && (
                                <p className="text-xs font-medium text-indigo-400">여러 장 동시 선택 가능</p>
                              )}
                              <p className="text-xs text-gray-400">{ACCEPT[activeSection]}</p>
                            </div>
                          )}
                        </div>
                        {(activeSection === 'gallery' || activeSection === 'youthGallery') && (
                          <p className="mt-1.5 text-xs text-gray-400">이미지는 최대 1920 px로 자동 압축됩니다 · max. 1920 px</p>
                        )}
                        {activeSection === 'bulletins' && (
                          <p className="mt-1.5 text-xs text-gray-400">이미지는 최대 1200 px로 자동 압축됩니다 · max. 1200 px</p>
                        )}
                      </div>
                    )}

                    {/* Progress */}
                    {status === 'uploading' && (
                      <div>
                        <div className="mb-1.5 flex justify-between text-xs text-gray-500">
                          <span>{a('uploadingLabel')}</span>
                          {MULTI_SECTIONS.has(activeSection)
                            ? <span className="font-semibold">{multiProgress.done} / {multiProgress.total}</span>
                            : <span className="font-semibold">{progress}%</span>
                          }
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                          <div
                            className="h-full rounded-full bg-indigo-600 transition-all duration-200"
                            style={{ width: MULTI_SECTIONS.has(activeSection)
                              ? `${multiProgress.total ? Math.round((multiProgress.done / multiProgress.total) * 100) : 0}%`
                              : `${progress}%`
                            }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Success */}
                    {status === 'success' && (
                      <div className="flex items-center gap-3 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700 ring-1 ring-green-200">
                        <CheckIcon />
                        <span>{TEXT_COLLECTIONS.has(activeSection) ? a('noticeSuccess') : a('success')(labelOf(activeItem))}</span>
                      </div>
                    )}

                    {/* Error */}
                    {status === 'error' && (
                      <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">{errorMsg}</div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-2 border-t border-gray-50 pt-2">
                      {(status === 'success' || status === 'error') && (
                        <button
                          type="button"
                          onClick={reset}
                          className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                        >
                          {a('uploadAnotherBtn')}
                        </button>
                      )}
                      <button
                        type="submit"
                        disabled={
                          status === 'uploading' || compressing ||
                          (!MULTI_SECTIONS.has(activeSection) && !title.trim()) ||
                          (TEXT_COLLECTIONS.has(activeSection) ? !noticeContent.trim() : MULTI_SECTIONS.has(activeSection) ? multiFiles.length === 0 : !file)
                        }
                        className="rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {status === 'uploading'
                          ? a('uploadingLabel')
                          : TEXT_COLLECTIONS.has(activeSection)
                          ? a('noticeSubmitBtn')
                          : MULTI_SECTIONS.has(activeSection) && multiFiles.length > 1
                          ? `${multiFiles.length}장 업로드`
                          : a('uploadBtn')}
                      </button>
                    </div>

                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {changePwOpen && <ChangePasswordModal onClose={() => setChangePwOpen(false)} />}
    </div>
  )
}

// ─── helpers ──────────────────────────────────────────────────────────────────

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// ─── icons ────────────────────────────────────────────────────────────────────

function CrossIcon() {
  return <svg className="h-4 w-4 text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M11 2h2v8h8v2h-8v10h-2V12H3v-2h8V2z" /></svg>
}
function DocumentIcon() {
  return <svg className="h-full w-full" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>
}
function PhotoIcon() {
  return <svg className="h-full w-full" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></svg>
}
function BellIcon() {
  return <svg className="h-full w-full" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" /></svg>
}
function CameraIcon() {
  return <svg className="h-full w-full" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" /><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" /></svg>
}
function CalendarIcon() {
  return <svg className="h-full w-full" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" /></svg>
}
function CogIcon() {
  return <svg className="h-full w-full" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
}
function UploadIcon() {
  return <svg className="h-full w-full" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" /></svg>
}
function FileIcon() {
  return <svg className="h-full w-full" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>
}
function CheckIcon() {
  return <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
}
function SparkleIcon() {
  return <svg className="h-3.5 w-3.5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" /></svg>
}
function InfoIcon() {
  return <svg className="h-full w-full" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" /></svg>
}
function UsersIcon() {
  return <svg className="h-full w-full" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" /></svg>
}
function PaperclipAdminIcon() {
  return <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M18.375 12.739l-7.693 7.693a4.5 4.5 0 01-6.364-6.364l10.94-10.94A3 3 0 1119.5 7.372L8.552 18.32m.009-.01l-.01.01m5.699-9.941l-7.81 7.81a1.5 1.5 0 002.112 2.13" /></svg>
}
function XSmallIcon() {
  return <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
}
