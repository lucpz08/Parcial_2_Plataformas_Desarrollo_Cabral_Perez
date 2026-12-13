import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, Check, CheckCheck, MessageSquareOff, ShieldAlert } from 'lucide-react'
import { ReviewModal } from '@/components/reviews/ReviewModal/ReviewModal'
import { ReviewPrompt } from '@/components/reviews/ReviewPrompt/ReviewPrompt'
import { PageLoader } from '@/components/layout/PageLoader/PageLoader'
import { Alert, Avatar, Badge, Button, EmptyState, ErrorState, StarRating } from '@/components/ui'
import { useApi } from '@/hooks/useApi'
import { useLiveApi } from '@/hooks/useLiveApi'
import { useToast } from '@/hooks/useToast'
import { chatsApi } from '@/services/api/chats'
import { claimsApi } from '@/services/api/claims'
import { cx } from '@/utils/cx'
import { formatTime } from '@/utils/format'
import { groupMessagesByDay } from './chatUtils'
import { ListingContext } from './ListingContext'
import { MessageComposer } from './MessageComposer'
import styles from './ChatsPage.module.css'

const THREAD_REFRESH_MS = 10000

export function ChatThread({ conversationId, user }) {
  const toast = useToast()
  const scrollRef = useRef(null)
  const [reviewOpen, setReviewOpen] = useState(false)
  const thread = useLiveApi(() => chatsApi.get(conversationId), [conversationId], { interval: THREAD_REFRESH_MS })
  const conversation = thread.data
  const messages = conversation?.messages ?? []
  const unread = messages.filter((message) => message.senderId !== user.id && !message.readAt).length
  const claimId = conversation?.claimId ?? null
  const feedback = useApi(() => (claimId ? claimsApi.feedback(claimId) : Promise.resolve(null)), [claimId])

  useEffect(() => {
    if (unread > 0) chatsApi.markAsRead(conversationId).catch(() => {})
  }, [conversationId, unread])

  useEffect(() => {
    const container = scrollRef.current
    if (container) container.scrollTop = container.scrollHeight
  }, [messages.length])

  if (thread.error && thread.error.status !== 404) {
    return <ErrorState error={thread.error} onRetry={thread.reload} title="No pudimos cargar la conversación" />
  }
  if (!conversation && !thread.error) return <PageLoader />

  if (!conversation || !conversation.peer) {
    return (
      <EmptyState
        icon={MessageSquareOff}
        title="No encontramos esta conversación"
        description="Puede que no exista o que no participes de ella."
        action={
          <Button as={Link} to="/chats" variant="outline">
            Volver a mis chats
          </Button>
        }
      />
    )
  }

  const { peer, listing } = conversation
  const peerSuspended = peer.status !== 'activo'
  const reviewContext = feedback.data ?? null

  async function handleSend(text) {
    try {
      await chatsApi.send(conversationId, text)
      return true
    } catch (error) {
      toast.error('No se pudo enviar', error.message)
      return false
    }
  }

  return (
    <>
      <header className={styles.threadHeader}>
        <Link to="/chats" className={styles.threadBack} aria-label="Volver a la lista de chats">
          <ArrowLeft size={20} />
        </Link>
        <Avatar name={peer.displayName} src={peer.avatarUrl} size={42} />
        <div className={styles.threadPeer}>
          <Link to={`/usuarios/${peer.id}`}>{peer.displayName}</Link>
          <span>
            <StarRating value={peer.rating.average} size={11} />
            @{peer.username}
            {peer.province && ` · ${peer.province}`}
          </span>
        </div>
        {peerSuspended && (
          <Badge tone="danger" icon={ShieldAlert}>
            Suspendida
          </Badge>
        )}
      </header>

      <ListingContext listing={listing} userId={user.id} />
      {reviewContext && !reviewContext.myReview && (
        <ReviewPrompt context={reviewContext} onReview={() => setReviewOpen(true)} compact />
      )}
      <ReviewModal
        context={reviewOpen && reviewContext && !reviewContext.myReview ? reviewContext : null}
        onClose={() => setReviewOpen(false)}
        onSubmitted={feedback.reload}
      />

      <div className={styles.messages} ref={scrollRef} aria-live="polite">
        {messages.length === 0 && (
          <p className={styles.threadEmpty}>
            Este es el comienzo de tu conversación con {peer.displayName}. Saludá y coordiná los detalles.
          </p>
        )}
        {groupMessagesByDay(messages).map((day) => (
          <section key={day.key} className={styles.day} aria-label={day.label}>
            <span className={styles.dayLabel}>{day.label}</span>
            {day.messages.map((message) => {
              const mine = message.senderId === user.id
              return (
                <div
                  key={message.id}
                  className={cx(styles.bubble, mine ? styles.mine : styles.theirs, message.isLastInGroup && styles.lastInGroup)}
                >
                  <p>{message.body}</p>
                  <span className={styles.bubbleMeta}>
                    {formatTime(message.createdAt)}
                    {mine &&
                      (message.readAt ? (
                        <CheckCheck size={14} className={styles.read} aria-label="Leído" />
                      ) : (
                        <Check size={14} aria-label="Enviado" />
                      ))}
                  </span>
                </div>
              )
            })}
          </section>
        ))}
      </div>

      {peerSuspended && (
        <Alert tone="warning" className={styles.threadAlert}>
          Esta cuenta fue suspendida por moderación. No podés enviarle mensajes.
        </Alert>
      )}
      <MessageComposer
        key={conversationId}
        onSend={handleSend}
        disabled={peerSuspended}
        showQuickReplies={Boolean(listing) && !messages.some((message) => message.senderId === user.id)}
      />
    </>
  )
}
