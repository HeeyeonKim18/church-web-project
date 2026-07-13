import { collection, addDoc, Timestamp } from 'firebase/firestore'
import { db } from '../firebaseConfig'

// Public test PDF — used for all sample bulletins
const SAMPLE_PDF = 'https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf'

const ITEMS = [
  { title: '2026년 6월 29일 주보', date: '2026-06-29' },
  { title: '2026년 6월 22일 주보', date: '2026-06-22' },
  { title: '2026년 6월 15일 주보', date: '2026-06-15' },
  { title: '2026년 6월 8일 주보', date: '2026-06-08' },
  { title: '2026년 6월 1일 주보', date: '2026-06-01' },
  { title: '2026년 5월 25일 주보', date: '2026-05-25' },
  { title: '2026년 5월 18일 주보', date: '2026-05-18' },
  { title: '2026년 5월 11일 주보', date: '2026-05-11' },
]

export async function seedBulletins() {
  const ref = collection(db, 'bulletins')
  for (const item of ITEMS) {
    const slug = item.date.replace(/-/g, '')
    await addDoc(ref, {
      title: item.title,
      downloadURL: SAMPLE_PDF,
      fileName: `bulletin_${slug}.pdf`,
      fileType: 'application/pdf',
      fileSize: 870_000,
      timestamp: Timestamp.fromDate(new Date(item.date)),
    })
  }
}
