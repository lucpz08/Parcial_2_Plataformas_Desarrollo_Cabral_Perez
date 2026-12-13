import { Navigate } from 'react-router'
import { PageLoader } from '@/components/layout/PageLoader/PageLoader'
import { useAuth } from '@/hooks/useAuth'

export function HomeRedirect() {
  const { isAdmin, loading } = useAuth()
  if (loading) return <PageLoader />
  return <Navigate to={isAdmin ? '/admin' : '/explorar'} replace />
}
