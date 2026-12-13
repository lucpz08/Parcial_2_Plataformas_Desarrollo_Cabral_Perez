import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { CheckCircle2, Flag, LogIn, MessageCircle, Pencil, Trash2, Unlock, XCircle } from 'lucide-react'
import { ReviewModal } from '@/components/reviews/ReviewModal/ReviewModal'
import { ReviewPrompt } from '@/components/reviews/ReviewPrompt/ReviewPrompt'
import { Alert, Avatar, Button, ConfirmDialog, StarRating } from '@/components/ui'
import { useApi } from '@/hooks/useApi'
import { useToast } from '@/hooks/useToast'
import { chatsApi } from '@/services/api/chats'
import { claimsApi } from '@/services/api/claims'
import { listingsApi } from '@/services/api/listings'
import { formatDate, formatRelative } from '@/utils/format'
import { CLAIM_COPY } from './claimCopy'
import { ReportModal } from './ReportModal'
import styles from './ListingDetailPage.module.css'

export function ListingActions({ listing, activeClaim, claimant, lastClaim, role, user, onChanged }) {
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const [pending, setPending] = useState(null)
  const [running, setRunning] = useState(false)
  const [openingChat, setOpeningChat] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const copy = CLAIM_COPY[listing.intent]
  const sellerName = listing.seller.displayName

  const canLoadFeedback = Boolean(user && lastClaim?.id && lastClaim.status === 'completed')
  const feedback = useApi(
    () => (canLoadFeedback ? claimsApi.feedback(lastClaim.id) : Promise.resolve(null)),
    [canLoadFeedback, lastClaim?.id, user?.id],
  )
  const reviewContext = feedback.data ?? null

  async function run(action, successMessage, afterSuccess) {
    setRunning(true)
    try {
      await action()
      toast.success(successMessage)
      afterSuccess?.()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setRunning(false)
      setPending(null)
      onChanged()
    }
  }

  async function openChat(peerId) {
    setOpeningChat(true)
    try {
      const conversation = await chatsApi.open({ peerId, listingId: listing.id })
      navigate(`/chats/${conversation.id}`)
    } catch (error) {
      toast.error('No se pudo abrir el chat', error.message)
      setOpeningChat(false)
    }
  }

  const dialogs = {
    claim: {
      title: copy.title,
      message: copy.message(sellerName),
      confirmLabel: copy.label,
      onConfirm: () => run(() => claimsApi.claim(listing.id), copy.success),
    },
    cancelClaim: {
      title: '¿Cancelar tu reserva?',
      message: 'La carta vuelve a quedar disponible para otros coleccionistas.',
      confirmLabel: 'Cancelar reserva',
      danger: true,
      onConfirm: () => run(() => claimsApi.cancel(activeClaim.id), 'Cancelaste la reserva.'),
    },
    release: {
      title: '¿Liberar la reserva?',
      message: `${claimant?.displayName} pierde la reserva y la carta vuelve a estar disponible en Explorar.`,
      confirmLabel: 'Liberar reserva',
      danger: true,
      onConfirm: () => run(() => claimsApi.cancel(activeClaim.id), 'La publicación volvió a estar disponible.'),
    },
    complete: {
      title: '¿Marcar como completada?',
      message: 'Confirmá solo si ya se concretó el pago o el intercambio. La publicación se cierra definitivamente.',
      confirmLabel: 'Marcar completada',
      onConfirm: () => run(() => claimsApi.complete(activeClaim.id), '¡Transacción completada!', () => setReviewOpen(true)),
    },
    close: {
      title: '¿Dar de baja la publicación?',
      message: 'Deja de mostrarse en Explorar. La carta sigue en tu álbum.',
      confirmLabel: 'Dar de baja',
      danger: true,
      onConfirm: () => run(() => listingsApi.close(listing.id), 'Publicación dada de baja.'),
    },
  }

  function renderClosed() {
    if (listing.status === 'completado') {
      return (
        <>
          <Alert tone="success" title="Transacción completada">
            {lastClaim?.closedAt ? `Se concretó el ${formatDate(lastClaim.closedAt)}.` : 'Esta publicación ya se concretó.'}
          </Alert>
          <ReviewPrompt context={reviewContext} onReview={() => setReviewOpen(true)} />
        </>
      )
    }
    if (listing.moderationReason) {
      return (
        <Alert tone="danger" title="Dada de baja por moderación">
          {role === 'owner' ? `Motivo: ${listing.moderationReason}` : 'Esta publicación infringía las normas de la comunidad.'}
        </Alert>
      )
    }
    return (
      <Alert tone="warning" title="Publicación dada de baja">
        {role === 'owner' ? 'Ya no se muestra en Explorar.' : 'Esta carta ya no está disponible.'}
      </Alert>
    )
  }

  function renderGuest() {
    return (
      <>
        <Button as={Link} to="/login" state={{ from: location.pathname }} size="lg" icon={LogIn} fullWidth>
          Ingresá para {listing.intent === 'busco' ? 'ofrecer tu carta' : 'reservar'}
        </Button>
        <p className={styles.actionsHint}>
          ¿No tenés cuenta? <Link to="/registro">Creala gratis</Link> en un minuto.
        </p>
      </>
    )
  }

  function renderOwner() {
    if (listing.status === 'reservado' && activeClaim) {
      return (
        <>
          <div className={styles.claimant}>
            <Avatar name={claimant?.displayName} src={claimant?.avatarUrl} size={44} />
            <div className={styles.claimantText}>
              <span className={styles.claimantLabel}>Reservada {formatRelative(activeClaim.createdAt)} por</span>
              <Link to={`/usuarios/${claimant?.id}`} className={styles.claimantName}>
                {claimant?.displayName}
              </Link>
              <StarRating value={claimant?.rating.average ?? 0} count={claimant?.rating.count} size={12} showValue />
            </div>
          </div>
          <div className={styles.actionsRow}>
            <Button icon={CheckCircle2} variant="secondary" onClick={() => setPending('complete')}>
              Marcar completada
            </Button>
            <Button variant="outline" icon={MessageCircle} onClick={() => openChat(activeClaim.claimantId)} loading={openingChat}>
              Ir al chat
            </Button>
          </div>
          <Button variant="ghost" size="sm" icon={Unlock} onClick={() => setPending('release')}>
            Liberar reserva
          </Button>
        </>
      )
    }

    return (
      <>
        <Alert tone="info" title="Esta es tu publicación">
          Cuando alguien la reserve vas a ver acá sus datos y el acceso al chat.
        </Alert>
        <div className={styles.actionsRow}>
          <Button as={Link} to={`/publicar?editar=${listing.id}`} variant="outline" icon={Pencil}>
            Editar
          </Button>
          <Button variant="ghost" icon={Trash2} onClick={() => setPending('close')}>
            Dar de baja
          </Button>
        </div>
      </>
    )
  }

  function renderClaimant() {
    return (
      <>
        <Alert tone="success" title="La reservaste vos">
          Coordiná con {sellerName} por chat. Si no se concreta, podés cancelar la reserva.
        </Alert>
        <div className={styles.actionsRow}>
          <Button icon={MessageCircle} onClick={() => openChat(listing.userId)} loading={openingChat}>
            Ir al chat
          </Button>
          <Button variant="ghost" icon={XCircle} onClick={() => setPending('cancelClaim')}>
            Cancelar reserva
          </Button>
        </div>
      </>
    )
  }

  function renderVisitor() {
    if (listing.status === 'reservado') {
      return (
        <>
          <Alert tone="warning" title="Reservada por otro coleccionista">
            Si la reserva se cancela, vuelve a estar disponible.
          </Alert>
          <Button variant="outline" icon={MessageCircle} onClick={() => openChat(listing.userId)} loading={openingChat}>
            Consultar a {sellerName}
          </Button>
        </>
      )
    }

    return (
      <>
        <Button size="lg" variant={listing.intent === 'busco' ? 'gold' : 'primary'} fullWidth onClick={() => setPending('claim')}>
          {copy.label}
        </Button>
        <Button variant="outline" icon={MessageCircle} fullWidth onClick={() => openChat(listing.userId)} loading={openingChat}>
          Consultar por chat
        </Button>
        <p className={styles.actionsHint}>La primera persona en reservar se queda con la carta.</p>
      </>
    )
  }

  const isClosed = listing.status === 'completado' || listing.status === 'cancelado'
  const renderers = { guest: renderGuest, owner: renderOwner, claimant: renderClaimant, visitor: renderVisitor }
  const dialog = pending ? dialogs[pending] : null
  const canReport = Boolean(user) && role !== 'owner' && !isClosed
  const alreadyReported = canReport && listing.reportedByMe

  return (
    <section className={styles.actions} aria-label="Acciones">
      {isClosed ? renderClosed() : renderers[role]()}
      {canReport &&
        (alreadyReported ? (
          <span className={styles.reportLink}>
            <Flag size={13} />
            Ya denunciaste esta publicación
          </span>
        ) : (
          <button type="button" className={styles.reportLink} onClick={() => setReportOpen(true)}>
            <Flag size={13} />
            Denunciar publicación
          </button>
        ))}
      {reportOpen && <ReportModal listing={listing} onClose={() => setReportOpen(false)} onReported={onChanged} />}
      <ConfirmDialog open={Boolean(dialog)} onClose={() => !running && setPending(null)} loading={running} {...dialog} />
      <ReviewModal
        context={reviewOpen && reviewContext && !reviewContext.myReview ? reviewContext : null}
        onClose={() => setReviewOpen(false)}
        onSubmitted={feedback.reload}
      />
    </section>
  )
}
