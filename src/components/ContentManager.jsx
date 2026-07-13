import { useState, useEffect, useCallback } from 'react'
import { collection, query, orderBy, getDocs, deleteDoc, updateDoc, doc } from 'firebase/firestore'
import { ref, deleteObject } from 'firebase/storage'
import { db, storage } from '../firebaseConfig'
import { useLanguage } from '../i18n/LanguageContext'

const CATEGORY_KEYS = {
  notices:      ['General', 'Event', 'Urgent'],
  youthEvents:  ['Regular', 'Special', 'Retreat', 'Social'],
  youthGallery: ['Worship', 'Event', 'Fellowship', 'Other'],
}

const TEXT_SECTIONS = new Set(['notices', 'youthEvents'])

export default function ContentManager({ section }) {
  const { lang, tCat } = useLanguage()
  const [items, setItems]               = useState([])
  const [loading, setLoading]           = useState(true)
  const [editId, setEditId]             = useState(null)
  const [editForm, setEditForm]         = useState({})
  const [saving, setSaving]             = useState(false)
  const [confirmId, setConfirmId]       = useState(null)
  const [deleting, setDeleting]         = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setEditId(null)
    setConfirmId(null)
    try {
      const q = query(collection(db, section), orderBy('timestamp', 'desc'))
      const snap = await getDocs(q)
      setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    } finally {
      setLoading(false)
    }
  }, [section])

  useEffect(() => { load() }, [load])

  const startEdit = (item) => {
    setConfirmId(null)
    setEditId(item.id)
    setEditForm({
      title:    item.title    ?? '',
      content:  item.content  ?? '',
      category: item.category ?? (CATEGORY_KEYS[section]?.[0] ?? ''),
      isPinned: item.isPinned ?? false,
    })
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const patch = { title: editForm.title.trim() }
      if (TEXT_SECTIONS.has(section)) {
        patch.content  = editForm.content.trim()
        patch.isPinned = editForm.isPinned
      }
      if (CATEGORY_KEYS[section]) patch.category = editForm.category
      await updateDoc(doc(db, section, editId), patch)
      setItems((prev) => prev.map((i) => (i.id === editId ? { ...i, ...patch } : i)))
      setEditId(null)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (item) => {
    setDeleting(true)
    try {
      if (item.fileName) {
        await deleteObject(ref(storage, `${section}/${item.fileName}`)).catch(() => {})
      }
      await deleteDoc(doc(db, section, item.id))
      setItems((prev) => prev.filter((i) => i.id !== item.id))
      setConfirmId(null)
    } finally {
      setDeleting(false)
    }
  }

  const fmt = (ts) => {
    if (!ts) return ''
    const d = ts.toDate ? ts.toDate() : new Date(ts)
    return d.toLocaleDateString(lang === 'ko' ? 'ko-KR' : 'de-DE', {
      year: 'numeric', month: 'short', day: 'numeric',
    })
  }

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-indigo-600" />
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="py-16 text-center text-sm text-gray-400">등록된 콘텐츠가 없습니다.</div>
    )
  }

  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div key={item.id} className="overflow-hidden rounded-xl bg-white ring-1 ring-gray-200">

          {/* ── Row ── */}
          <div className="flex items-center gap-3 px-4 py-3">

            {/* Thumbnail / icon */}
            {item.downloadURL && item.fileType?.startsWith('image/') ? (
              <img
                src={item.downloadURL}
                alt=""
                className="h-12 w-12 shrink-0 rounded-lg object-cover ring-1 ring-gray-100"
              />
            ) : item.downloadURL ? (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-400">
                <FileIcon />
              </div>
            ) : (
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-base ${
                item.isPinned ? 'bg-amber-50' : 'bg-gray-50'
              }`}>
                {item.isPinned ? '📌' : '📄'}
              </div>
            )}

            {/* Meta */}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-gray-900">{item.title}</p>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                {item.category && (
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-500">
                    {tCat(section, item.category)}
                  </span>
                )}
                {item.timestamp && (
                  <span className="text-[11px] text-gray-400">{fmt(item.timestamp)}</span>
                )}
                {item.fileSize && (
                  <span className="text-[11px] text-gray-400">{fmtBytes(item.fileSize)}</span>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex shrink-0 items-center gap-1.5">
              {confirmId === item.id ? (
                <>
                  <span className="text-xs text-gray-500">삭제할까요?</span>
                  <button
                    onClick={() => handleDelete(item)}
                    disabled={deleting}
                    className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-600 disabled:opacity-50"
                  >
                    {deleting ? '…' : '삭제'}
                  </button>
                  <button
                    onClick={() => setConfirmId(null)}
                    className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50"
                  >
                    취소
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => (editId === item.id ? setEditId(null) : startEdit(item))}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      editId === item.id
                        ? 'border-indigo-200 bg-indigo-50 text-indigo-600'
                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {editId === item.id ? '닫기' : '수정'}
                  </button>
                  <button
                    onClick={() => { setConfirmId(item.id); setEditId(null) }}
                    className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-red-500 transition hover:border-red-200 hover:bg-red-50"
                  >
                    삭제
                  </button>
                </>
              )}
            </div>
          </div>

          {/* ── Edit form ── */}
          {editId === item.id && (
            <div className="space-y-3 border-t border-gray-100 bg-gray-50 px-4 py-4">

              <EditField label="제목">
                <input
                  value={editForm.title}
                  onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))}
                  className={inputCls}
                />
              </EditField>

              {TEXT_SECTIONS.has(section) && (
                <EditField label="내용">
                  <textarea
                    rows={4}
                    value={editForm.content}
                    onChange={(e) => setEditForm((f) => ({ ...f, content: e.target.value }))}
                    className={`${inputCls} resize-y`}
                  />
                </EditField>
              )}

              {CATEGORY_KEYS[section] && (
                <EditField label="카테고리">
                  <select
                    value={editForm.category}
                    onChange={(e) => setEditForm((f) => ({ ...f, category: e.target.value }))}
                    className={inputCls}
                  >
                    {CATEGORY_KEYS[section].map((k) => (
                      <option key={k} value={k}>{tCat(section, k)}</option>
                    ))}
                  </select>
                </EditField>
              )}

              {TEXT_SECTIONS.has(section) && (
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editForm.isPinned}
                    onChange={(e) => setEditForm((f) => ({ ...f, isPinned: e.target.checked }))}
                    className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-xs font-medium text-gray-700">상단 고정</span>
                </label>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  onClick={() => setEditId(null)}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-xs font-medium text-gray-600 hover:bg-gray-100"
                >
                  취소
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving || !editForm.title.trim()}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                >
                  {saving ? '저장 중…' : '저장'}
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

function EditField({ label, children }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-gray-600">{label}</label>
      {children}
    </div>
  )
}

function FileIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
    </svg>
  )
}

function fmtBytes(b) {
  if (!b) return ''
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`
  return `${(b / (1024 * 1024)).toFixed(1)} MB`
}

const inputCls =
  'w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20'
