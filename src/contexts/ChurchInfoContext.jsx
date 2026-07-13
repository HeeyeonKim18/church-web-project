import { createContext, useContext, useEffect, useState } from 'react'
import { doc, onSnapshot } from 'firebase/firestore'
import { db } from '../firebaseConfig'

const ChurchInfoContext = createContext({})

export function ChurchInfoProvider({ children }) {
  const [info, setInfo] = useState({})

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'church_info', 'main'), (snap) => {
      setInfo(snap.exists() ? snap.data() : {})
    })
    return unsub
  }, [])

  return (
    <ChurchInfoContext.Provider value={info}>
      {children}
    </ChurchInfoContext.Provider>
  )
}

export function useChurchInfo() {
  return useContext(ChurchInfoContext)
}
