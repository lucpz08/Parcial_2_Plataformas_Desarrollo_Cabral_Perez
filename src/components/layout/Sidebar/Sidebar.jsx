import { NavLink } from 'react-router'
import { Plus, UserPlus } from 'lucide-react'
import { Button } from '@/components/ui'
import { ROLES } from '@/data/constants'
import { useAuth } from '@/hooks/useAuth'
import { useLiveApi } from '@/hooks/useLiveApi'
import { api } from '@/services/api/client'
import { chatsApi } from '@/services/api/chats'
import { matchesApi } from '@/services/api/matches'
import { cx } from '@/utils/cx'
import { Logo } from '../Logo/Logo'
import { getNavigationFor } from './navigation'
import styles from './Sidebar.module.css'

function SidebarPromo({ user, onNavigate }) {
  if (!user) {
    return (
      <div className={styles.promo}>
        <strong>Sumate a Riolup</strong>
        <p>Creá tu cuenta para armar tu álbum y publicar cartas.</p>
        <Button as={NavLink} to="/registro" onClick={onNavigate} variant="gold" size="sm" icon={UserPlus} fullWidth>
          Crear cuenta
        </Button>
      </div>
    )
  }

  return (
    <div className={styles.promo}>
      <strong>¿Tenés cartas repetidas?</strong>
      <p>Publicalas y encontrá coleccionistas de tu provincia.</p>
      <Button as={NavLink} to="/publicar" onClick={onNavigate} variant="gold" size="sm" icon={Plus} fullWidth>
        Publicar carta
      </Button>
    </div>
  )
}

const EMPTY_BADGES = { unreadMessages: 0, matches: 0, moderationQueue: 0 }

async function loadBadges(user) {
  if (!user) return EMPTY_BADGES
  const [unreadMessages, matches, moderation] = await Promise.all([
    chatsApi.unreadCount(),
    matchesApi.count(),
    user.role === ROLES.ADMIN ? api.get('/admin/moderation/counts').then((data) => data.result) : null,
  ])
  return {
    unreadMessages,
    matches,
    moderationQueue: moderation ? moderation.verifications + moderation.reports : 0,
  }
}

export function Sidebar({ open, onNavigate }) {
  const { user } = useAuth()
  const request = useLiveApi(() => loadBadges(user), [user?.id, user?.role])
  const badges = (user && request.data) || EMPTY_BADGES

  return (
    <aside className={cx(styles.sidebar, open && styles.open)} aria-label="Navegación principal">
      <div className={styles.brand}>
        <Logo to="/" />
      </div>

      <nav className={styles.nav}>
        {getNavigationFor(user).map((group) => (
          <div key={group.title} className={styles.group}>
            <span className={styles.groupTitle}>{group.title}</span>
            <ul className={styles.list}>
              {group.items.map(({ to, label, icon: Icon, end, badge }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={end}
                    onClick={onNavigate}
                    className={({ isActive }) => cx(styles.link, isActive && styles.active)}
                  >
                    <Icon size={20} />
                    <span>{label}</span>
                    {badge && badges[badge] > 0 && (
                      <span className={styles.badge} aria-label={`${badges[badge]} sin leer`}>
                        {badges[badge]}
                      </span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className={styles.footer}>
        <SidebarPromo user={user} onNavigate={onNavigate} />
      </div>
    </aside>
  )
}
