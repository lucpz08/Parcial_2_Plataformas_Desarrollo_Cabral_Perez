import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { MessageSquarePlus, MessagesSquare } from 'lucide-react'
import { Button, EmptyState, ErrorState } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useLiveApi } from '@/hooks/useLiveApi'
import { useToast } from '@/hooks/useToast'
import { chatsApi } from '@/services/api/chats'
import { cx } from '@/utils/cx'
import { ChatThread } from './ChatThread'
import { ConversationList } from './ConversationList'
import { NewChatModal } from './NewChatModal'
import styles from './ChatsPage.module.css'

const CONVERSATIONS_REFRESH_MS = 15000

export function ChatsPage() {
  const { conversationId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const [newChatOpen, setNewChatOpen] = useState(false)

  const list = useLiveApi(() => chatsApi.list(), [user.id], { interval: CONVERSATIONS_REFRESH_MS })
  const conversations = list.data ?? []
  const active = conversations.find((conversation) => String(conversation.id) === conversationId)
  const unreadTotal = conversations.reduce((sum, conversation) => sum + conversation.unreadCount, 0)
  useDocumentTitle(active ? `Chat con ${active.peer.displayName}` : unreadTotal > 0 ? `(${unreadTotal}) Chats` : 'Chats')

  async function startChat(peer) {
    try {
      const conversation = await chatsApi.open({ peerId: peer.id })
      setNewChatOpen(false)
      navigate(`/chats/${conversation.id}`)
    } catch (error) {
      toast.error('No se pudo iniciar el chat', error.message)
    }
  }

  return (
    <div className={cx(styles.page, conversationId && styles.hasThread)}>
      {list.error && !list.data ? (
        <aside className={styles.list}>
          <ErrorState error={list.error} onRetry={list.reload} title="No pudimos cargar tus chats" />
        </aside>
      ) : (
        <ConversationList
          conversations={conversations}
          loading={list.data === undefined}
          userId={user.id}
          onNewChat={() => setNewChatOpen(true)}
        />
      )}

      <section className={styles.thread}>
        {conversationId ? (
          <ChatThread key={conversationId} conversationId={conversationId} user={user} />
        ) : (
          <EmptyState
            icon={MessagesSquare}
            title="Elegí una conversación"
            description="Coordiná pagos, envíos e intercambios con otros coleccionistas sin salir de Riolup."
            action={
              <Button variant="outline" icon={MessageSquarePlus} onClick={() => setNewChatOpen(true)}>
                Nuevo chat
              </Button>
            }
          />
        )}
      </section>

      <NewChatModal open={newChatOpen} onClose={() => setNewChatOpen(false)} onSelect={startChat} />
    </div>
  )
}
