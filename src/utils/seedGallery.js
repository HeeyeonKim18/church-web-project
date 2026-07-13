import { collection, addDoc, Timestamp } from 'firebase/firestore'
import { db } from '../firebaseConfig'

const ITEMS = [
  { title: '2026년 부활절 연합 예배', seed: 'church-easter', date: '2026-04-05' },
  { title: '성탄 촛불 예배 2025', seed: 'candle-service', date: '2025-12-24' },
  { title: '여름 수련회 — 바이에른 캠프', seed: 'camp-nature', date: '2025-08-17' },
  { title: '새 가족 환영 모임', seed: 'community-welcome', date: '2026-03-09' },
  { title: '교회 대청소 봉사', seed: 'volunteer-clean', date: '2026-06-14' },
  { title: '찬양 예배의 밤', seed: 'worship-praise', date: '2026-05-03' },
  { title: '어린이 주일학교 발표회', seed: 'kids-school', date: '2026-06-01' },
  { title: '친교 식사 — 추석 감사절', seed: 'fellowship-meal', date: '2025-09-29' },
  { title: '청년부 MT 사진', seed: 'youth-trip', date: '2025-11-22' },
  { title: '성경 공부 모임', seed: 'bible-study', date: '2026-02-12' },
]

export async function seedGallery() {
  const ref = collection(db, 'gallery')
  for (const item of ITEMS) {
    const url = `https://picsum.photos/seed/${item.seed}/800/600`
    await addDoc(ref, {
      title: item.title,
      downloadURL: url,
      fileName: `sample_${item.seed}.jpg`,
      fileType: 'image/jpeg',
      fileSize: Math.floor(Math.random() * 400_000) + 150_000,
      timestamp: Timestamp.fromDate(new Date(item.date)),
    })
  }
}
