import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Handshake, Layers, Library, Star, UserX } from 'lucide-react'
import { PendingReviews } from '@/components/reviews/PendingReviews/PendingReviews'
import { PageLoader } from '@/components/layout/PageLoader/PageLoader'
import { Alert, Button, EmptyState, ErrorState, StatCard, Tabs } from '@/components/ui'
import { useApi } from '@/hooks/useApi'
import { useAuth } from '@/hooks/useAuth'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useToast } from '@/hooks/useToast'
import { chatsApi } from '@/services/api/chats'
import { profilesApi } from '@/services/api/profiles'
import { pluralize } from '@/utils/format'
import { ProfileHeader } from './ProfileHeader'
import { ClaimsTab, CollectionTab, ListingsTab, ReviewsTab } from './ProfileTabs'
import styles from './ProfilePage.module.css'

function ProfileContent({ profile, isOwn, viewer, onChanged }) {
  const navigate = useNavigate()
  const toast = useToast()
  const [tab, setTab] = useState('listings')
  const { user, stats } = profile
  const firstName = user.displayName.split(' ')[0]
  const { hidden } = profile

  async function handleMessage() {
    try {
      const conversation = await chatsApi.open({ peerId: user.id })
      navigate(`/chats/${conversation.id}`)
    } catch (error) {
      toast.error('No se pudo abrir el chat', error.message)
    }
  }

  const tabs = [
    { value: 'listings', label: 'Publicaciones', count: stats.activeListings },
    { value: 'reviews', label: 'Reseñas', count: stats.rating.count },
    { value: 'collection', label: 'Colección', count: profile.collection.length },
    ...(isOwn ? [{ value: 'claims', label: 'Mis reservas' }] : []),
  ]

  return (
    <div className={styles.page}>
      <ProfileHeader user={user} isOwn={isOwn} viewer={viewer} onMessage={handleMessage} />

      {hidden ? (
        <Alert tone="warning" title="Cuenta suspendida">
          Esta cuenta fue suspendida por el equipo de moderación y sus publicaciones no están visibles.
        </Alert>
      ) : (
        <>
          {user.status !== 'activo' && (
            <Alert tone="warning" title="Cuenta suspendida">
              {isOwn
                ? 'Tus publicaciones no se muestran en Explorar mientras la cuenta esté suspendida.'
                : 'Ves este perfil completo porque sos administrador.'}
            </Alert>
          )}

          <div className={styles.stats}>
            <StatCard
              icon={Star}
              tone="gold"
              label="Reputación"
              value={stats.rating.count > 0 ? stats.rating.average.toFixed(1) : '—'}
              hint={pluralize(stats.rating.count, 'reseña', 'reseñas')}
            />
            <StatCard
              icon={Handshake}
              tone="success"
              label="Transacciones"
              value={stats.completedTransactions}
              hint="Completadas"
            />
            <StatCard icon={Layers} label="Publicaciones" value={stats.activeListings} hint="Activas" />
            <StatCard icon={Library} label="Cartas" value={stats.cards} hint="En su álbum" />
          </div>

          {isOwn && <PendingReviews onReviewed={onChanged} />}

          <Tabs tabs={tabs} value={tab} onChange={setTab} />

          {tab === 'listings' && (
            <ListingsTab
              activeListings={profile.activeListings}
              pastListings={profile.pastListings}
              isOwn={isOwn}
              firstName={firstName}
            />
          )}
          {tab === 'reviews' && (
            <ReviewsTab reviews={profile.reviews} rating={stats.rating} firstName={firstName} isOwn={isOwn} />
          )}
          {tab === 'collection' && <CollectionTab collection={profile.collection} isOwn={isOwn} firstName={firstName} />}
          {tab === 'claims' && isOwn && <ClaimsTab />}
        </>
      )}
    </div>
  )
}

export function ProfilePage() {
  const params = useParams()
  const { user: viewer } = useAuth()
  const userId = String(params.userId ?? viewer?.id ?? '')
  const request = useApi(() => profilesApi.get(userId), [userId, viewer?.id])
  const profile = request.data && String(request.data.user.id) === userId ? request.data : null
  const isOwn = Boolean(viewer) && String(viewer.id) === userId
  const notFound = request.error?.status === 404
  useDocumentTitle(profile ? (isOwn ? 'Mi perfil' : profile.user.displayName) : notFound ? 'Perfil no encontrado' : 'Perfil')

  if (request.error && !notFound) {
    return <ErrorState error={request.error} onRetry={request.reload} title="No pudimos cargar el perfil" />
  }
  if (!profile && !notFound) return <PageLoader />

  if (!profile) {
    return (
      <EmptyState
        icon={UserX}
        title="No encontramos este perfil"
        description="Puede que la cuenta se haya eliminado o que el enlace no sea correcto."
        action={
          <Button as={Link} to="/explorar">
            Ir a Explorar
          </Button>
        }
      />
    )
  }

  return <ProfileContent key={userId} profile={profile} isOwn={isOwn} viewer={viewer} onChanged={request.reload} />
}
