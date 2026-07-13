import { collection, addDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebaseConfig'

const DUMMY_NOTICES = [
  {
    title: '7월 주일 예배 안내',
    content:
      '이번 주 주일 예배는 오전 11시에 시작됩니다. 설교 제목은 "하나님의 은혜"이며, 예배 후 친교 시간이 있습니다. 모든 성도님들의 참석을 기다립니다.',
    category: 'General',
    isPinned: true,
  },
  {
    title: '2026 여름 수련회 참가 신청',
    content:
      '올해 여름 수련회는 8월 15일(토)~17일(월), 2박 3일 일정으로 진행됩니다. 장소는 바이에른 주 산악 캠프장이며, 참가비는 €50입니다. 참가를 원하시는 분은 7월 20일까지 담당자에게 연락해 주세요.',
    category: 'Event',
    isPinned: true,
  },
  {
    title: '교회 대청소 봉사자 모집',
    content:
      '7월 12일(토) 오전 10시부터 교회 대청소를 진행합니다. 함께 봉사해 주실 분들을 모집합니다. 간단한 식사를 제공할 예정이니 참여하실 분은 미리 알려주세요.',
    category: 'General',
    isPinned: false,
  },
  {
    title: '긴급 기도 요청 — 이 집사님 가정',
    content:
      '이용호 집사님의 부친께서 갑작스러운 수술을 받으셨습니다. 빠른 회복을 위해 함께 기도해 주시기 바랍니다. 병문안을 원하시는 분은 교회로 연락 주세요.',
    category: 'Urgent',
    isPinned: false,
  },
  {
    title: '새 가족 환영 모임 안내',
    content:
      '최근 새롭게 교회에 오신 분들을 환영하는 모임을 7월 20일(일) 예배 후 친교실에서 개최합니다. 새 가족 여러분과 교제하는 소중한 시간이 될 것입니다. 많은 참여 부탁드립니다.',
    category: 'Event',
    isPinned: false,
  },
  {
    title: '성경 공부 모임 참가자 모집',
    content:
      '매주 수요일 오후 7시 30분에 진행되는 성경 공부 모임에 참가하실 분을 모집합니다. 이번 학기에는 로마서를 함께 공부할 예정입니다. 신앙과 삶을 나누는 귀한 시간이 될 것입니다. 관심 있으신 분은 담당 목사님께 연락해 주세요.',
    category: 'General',
    isPinned: false,
  },
  {
    title: '특별 새벽 기도회 — 7월 한 달간',
    content:
      '7월 한 달간 매일 오전 6시에 특별 새벽 기도회를 진행합니다. 새벽을 깨워 하나님께 나아오는 귀한 시간에 함께해 주세요. 참석이 어려우신 분들은 가정에서라도 함께 기도해 주시기 바랍니다.',
    category: 'Event',
    isPinned: false,
  },
  {
    title: '헌금 납부 방법 안내',
    content:
      '교회 헌금은 주일 예배 시 헌금함에 넣으시거나, 교회 계좌로 이체하실 수 있습니다. 온라인 헌금은 교회 홈페이지 헌금 안내 페이지를 참고해 주세요. 독일 거주 성도님들은 PayPal 또는 Wise를 이용하실 수 있습니다.',
    category: 'General',
    isPinned: false,
  },
  {
    title: '교회 임시 주소 변경 안내',
    content:
      '8월 한 달간 예배당 내부 공사로 인해 예배 장소가 임시 변경됩니다. 변경된 장소는 Gemeindehaus Musterstraße 15, 10115 Berlin입니다. 불편을 드려 죄송하며 공사 후 더 좋은 환경으로 예배드릴 수 있도록 노력하겠습니다.',
    category: 'Urgent',
    isPinned: false,
  },
  {
    title: '독일어 예배 안내',
    content:
      '독일어권 성도님들과 독일인 이웃들을 위한 독일어 예배가 매월 첫째 주일 오후 2시에 진행됩니다. 한국어가 익숙하지 않으신 분들도 편하게 참석하실 수 있습니다. 지인들을 초대해 주세요.',
    category: 'General',
    isPinned: false,
  },
]

export async function seedNotices() {
  const ref = collection(db, 'notices')
  for (const notice of DUMMY_NOTICES) {
    await addDoc(ref, { ...notice, timestamp: serverTimestamp() })
  }
}
