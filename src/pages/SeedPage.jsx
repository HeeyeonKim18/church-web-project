import { useEffect, useState } from 'react'
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore'
import { db } from '../firebaseConfig'
import { seedNotices } from '../utils/seedNotices'
import { seedGallery } from '../utils/seedGallery'
import { seedBulletins } from '../utils/seedBulletins'

const COLLECTIONS = [
  { key: 'notices',   label: '공지사항', seed: seedNotices },
  { key: 'gallery',   label: '갤러리',   seed: seedGallery },
  { key: 'bulletins', label: '주보',     seed: seedBulletins },
]

async function clearAndSeed(key, seedFn) {
  const snap = await getDocs(collection(db, key))
  await Promise.all(snap.docs.map((d) => deleteDoc(doc(db, key, d.id))))
  await seedFn()
}

export default function SeedPage() {
  const [states, setStates] = useState(() =>
    Object.fromEntries(COLLECTIONS.map((c) => [c.key, 'idle']))
  )
  const [counts, setCounts] = useState({})

  const set = (key, val) => setStates((s) => ({ ...s, [key]: val }))

  useEffect(() => {
    const run = async () => {
      const results = await Promise.all(
        COLLECTIONS.map(async (c) => {
          const snap = await getDocs(collection(db, c.key))
          return [c.key, snap.size]
        })
      )
      const map = Object.fromEntries(results)
      setCounts(map)
      setStates(
        Object.fromEntries(
          COLLECTIONS.map((c) => [c.key, map[c.key] > 0 ? 'exists' : 'idle'])
        )
      )
    }
    run()
  }, [])

  const handleSeed = async (c) => {
    set(c.key, 'seeding')
    try {
      await c.seed()
      set(c.key, 'done')
    } catch (e) {
      console.error(e)
      set(c.key, 'error')
    }
  }

  const handleReplace = async (c) => {
    set(c.key, 'seeding')
    try {
      await clearAndSeed(c.key, c.seed)
      set(c.key, 'done')
    } catch (e) {
      console.error(e)
      set(c.key, 'error')
    }
  }

  const allDone = COLLECTIONS.every((c) => states[c.key] === 'done')

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm ring-1 ring-gray-200">
        <h1 className="text-lg font-bold text-gray-900">샘플 데이터 추가</h1>
        <p className="mt-1 text-sm text-gray-500">각 컬렉션에 테스트용 데이터를 추가합니다.</p>

        <div className="mt-6 space-y-3">
          {COLLECTIONS.map((c) => {
            const st = states[c.key]
            return (
              <div key={c.key} className="flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3 ring-1 ring-gray-100">
                <div>
                  <p className="text-sm font-semibold text-gray-800">{c.label}</p>
                  {st === 'exists' && (
                    <p className="text-xs text-gray-400">이미 {counts[c.key]}개 있음</p>
                  )}
                  {st === 'done' && (
                    <p className="text-xs text-green-600">추가 완료</p>
                  )}
                  {st === 'error' && (
                    <p className="text-xs text-red-500">오류 — 콘솔 확인</p>
                  )}
                </div>

                <div className="flex gap-2">
                  {st === 'idle' && (
                    <button
                      onClick={() => handleSeed(c)}
                      className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      추가
                    </button>
                  )}
                  {st === 'exists' && (
                    <>
                      <button
                        onClick={() => handleReplace(c)}
                        className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100"
                      >
                        교체
                      </button>
                      <button
                        onClick={() => handleSeed(c)}
                        className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        추가
                      </button>
                    </>
                  )}
                  {st === 'seeding' && (
                    <span className="text-xs text-gray-400">추가 중…</span>
                  )}
                  {st === 'done' && (
                    <span className="text-lg text-green-500">✓</span>
                  )}
                  {st === 'error' && (
                    <button
                      onClick={() => handleSeed(c)}
                      className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-50"
                    >
                      재시도
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {allDone && (
          <div className="mt-6 flex flex-col gap-2">
            {COLLECTIONS.map((c) => {
              const path = c.key === 'notices' ? '/notices' : `/${c.key}`
              return (
                <a
                  key={c.key}
                  href={path}
                  className="rounded-xl bg-gray-50 px-4 py-2.5 text-center text-sm font-medium text-indigo-600 ring-1 ring-gray-100 hover:bg-indigo-50"
                >
                  {c.label} 보기 →
                </a>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
