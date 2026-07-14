import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function ProtectedRoute({ children, requireSuperAdmin = false }) {
  const { currentUser, isSuperAdmin, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-[calc(100dvh-56px)] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-indigo-600" />
      </div>
    )
  }

  if (!currentUser) return <Navigate to="/login" replace />
  if (requireSuperAdmin && !isSuperAdmin) return <Navigate to="/admin" replace />

  return children
}
