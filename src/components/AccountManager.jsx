import { useState, useEffect } from 'react'
import {
  createUserWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth'
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore'
import { secondaryAuth, db } from '../firebaseConfig'
import { useAuth } from '../auth/AuthContext'

const toEmail = (username) =>
  username.includes('@') ? username.trim() : `${username.trim()}@admin.com`

export default function AccountManager() {
  const { currentUser } = useAuth()
  const [accounts, setAccounts] = useState([])
  const [form, setForm] = useState({ displayName: '', username: '', password: '' })
  const [status, setStatus] = useState('idle') // idle | submitting | success | error
  const [errorMsg, setErrorMsg] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'users'), (snap) => {
      setAccounts(
        snap.docs
          .map((d) => ({ uid: d.id, ...d.data() }))
          .filter((u) => u.role === 'subAdmin')
          .sort((a, b) => (a.createdAt?.seconds ?? 0) - (b.createdAt?.seconds ?? 0))
      )
    })
    return unsub
  }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.displayName.trim() || !form.username.trim() || form.password.length < 6) return

    setStatus('submitting')
    setErrorMsg('')

    try {
      const email = toEmail(form.username)
      // Create Auth account on secondary app so Super Admin stays signed in
      const { user } = await createUserWithEmailAndPassword(secondaryAuth, email, form.password)
      await updateProfile(user, { displayName: form.displayName.trim() })

      // Write role document to Firestore
      await setDoc(doc(db, 'users', user.uid), {
        email,
        displayName: form.displayName.trim(),
        username: form.username.trim(),
        role: 'subAdmin',
        createdAt: serverTimestamp(),
        createdBy: currentUser.uid,
      })

      // Sign out of secondary app so it's clean for next creation
      await secondaryAuth.signOut()

      setForm({ displayName: '', username: '', password: '' })
      setStatus('success')
      setTimeout(() => setStatus('idle'), 2500)
    } catch (err) {
      const msg =
        err.code === 'auth/email-already-in-use'
          ? '이미 사용 중인 아이디입니다.'
          : err.code === 'auth/weak-password'
          ? '비밀번호는 6자 이상이어야 합니다.'
          : err.message
      setErrorMsg(msg)
      setStatus('error')
    }
  }

  const handleDelete = async (uid) => {
    try {
      await deleteDoc(doc(db, 'users', uid))
      setDeleteTarget(null)
    } catch (err) {
      alert('삭제 실패: ' + err.message)
    }
  }

  return (
    <div className="space-y-8">

      {/* ── Create Sub-Admin ── */}
      <div className="rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
        <div className="border-b border-gray-100 px-6 py-4">
          <h2 className="text-sm font-semibold text-gray-900">새 부관리자 계정 만들기</h2>
          <p className="mt-0.5 text-xs text-gray-500">
            생성된 계정은 관리자 기능을 사용할 수 있지만 계정 관리는 불가합니다.
          </p>
        </div>

        <form onSubmit={handleCreate} className="space-y-4 px-6 py-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                이름 <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={form.displayName}
                onChange={(e) => setForm((f) => ({ ...f, displayName: e.target.value }))}
                placeholder="홍길동"
                required
                className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                아이디 <span className="text-red-400">*</span>
              </label>
              <div className="flex items-center rounded-lg border border-gray-200 transition focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20">
                <input
                  type="text"
                  value={form.username}
                  onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
                  placeholder="pastor.kim"
                  required
                  className="min-w-0 flex-1 rounded-l-lg bg-transparent px-3.5 py-2.5 text-sm outline-none"
                />
                <span className="shrink-0 rounded-r-lg bg-gray-50 px-3 py-2.5 text-xs text-gray-400 border-l border-gray-200">
                  @admin.com
                </span>
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              초기 비밀번호 <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                placeholder="6자 이상"
                minLength={6}
                required
                className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 pr-11 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                tabIndex={-1}
              >
                {showPassword ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>
            <p className="mt-1 text-xs text-gray-400">계정 생성 후 해당 관리자가 직접 변경해야 합니다.</p>
          </div>

          {status === 'error' && (
            <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">
              {errorMsg}
            </div>
          )}
          {status === 'success' && (
            <div className="flex items-center gap-2 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700 ring-1 ring-green-200">
              <CheckIcon /> 계정이 생성되었습니다.
            </div>
          )}

          <div className="flex justify-end border-t border-gray-50 pt-2">
            <button
              type="submit"
              disabled={status === 'submitting'}
              className="rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
            >
              {status === 'submitting' ? '생성 중…' : '계정 생성'}
            </button>
          </div>
        </form>
      </div>

      {/* ── Sub-Admin List ── */}
      <div className="rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
        <div className="border-b border-gray-100 px-6 py-4">
          <h2 className="text-sm font-semibold text-gray-900">부관리자 목록</h2>
          <p className="mt-0.5 text-xs text-gray-500">
            계정 삭제 시 즉시 관리자 접근 권한이 제거됩니다.
          </p>
        </div>

        {accounts.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
              <UsersIcon />
            </div>
            <p className="text-sm font-medium text-gray-500">등록된 부관리자가 없습니다</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {accounts.map((acc) => (
              <li key={acc.uid} className="flex items-center justify-between gap-4 px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-sm font-bold text-indigo-600">
                    {acc.displayName?.[0] ?? '?'}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{acc.displayName}</p>
                    <p className="text-xs text-gray-400">{acc.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => setDeleteTarget(acc)}
                  className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                >
                  삭제
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* ── Delete Confirm Modal ── */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-red-100">
              <TrashIcon />
            </div>
            <h3 className="text-base font-bold text-gray-900">계정을 삭제하시겠습니까?</h3>
            <p className="mt-1.5 text-sm text-gray-500">
              <span className="font-semibold">{deleteTarget.displayName}</span> ({deleteTarget.email}) 의
              관리자 권한이 즉시 제거됩니다.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-lg border border-gray-200 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
              >
                취소
              </button>
              <button
                onClick={() => handleDelete(deleteTarget.uid)}
                className="flex-1 rounded-lg bg-red-600 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                삭제
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function EyeIcon() {
  return <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
}
function EyeOffIcon() {
  return <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" /></svg>
}
function CheckIcon() {
  return <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
}
function UsersIcon() {
  return <svg className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" /></svg>
}
function TrashIcon() {
  return <svg className="h-5 w-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
}
