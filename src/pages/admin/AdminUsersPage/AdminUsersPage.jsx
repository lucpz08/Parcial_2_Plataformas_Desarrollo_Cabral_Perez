import { useState } from 'react'
import { Search, UserPlus, UsersRound } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader/PageHeader'
import { PageLoader } from '@/components/layout/PageLoader/PageLoader'
import { Button, ConfirmDialog, EmptyState, ErrorState, Input, Select, Tabs } from '@/components/ui'
import { ROLES } from '@/data/constants'
import { useApi } from '@/hooks/useApi'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { adminApi } from '@/services/api/admin'
import { pluralize } from '@/utils/format'
import { SuspendModal } from './SuspendModal'
import { UserFormModal } from './UserFormModal'
import { UsersTable } from './UsersTable'
import styles from './AdminUsersPage.module.css'

const TAB_FILTERS = {
  all: {},
  activo: { status: 'activo' },
  suspendido: { status: 'suspendido' },
  admin: { role: ROLES.ADMIN },
}

const EMPTY_COUNTS = { all: 0, activo: 0, suspendido: 0, admin: 0 }

const SORT_OPTIONS = [
  { value: 'recent', label: 'Más recientes' },
  { value: 'name', label: 'Nombre (A-Z)' },
  { value: 'rating', label: 'Mejor reputación' },
  { value: 'lastLogin', label: 'Último ingreso' },
]

export function AdminUsersPage() {
  const { user: currentUser } = useAuth()
  const toast = useToast()
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState('all')
  const [sort, setSort] = useState('recent')
  const [modal, setModal] = useState(null)
  const [running, setRunning] = useState(false)

  const list = useApi(() => adminApi.users.list({ query, sort, ...TAB_FILTERS[tab] }), [query, sort, tab])
  const countsRequest = useApi(() => adminApi.users.counts(), [])
  const users = list.data ?? []
  const counts = countsRequest.data ?? EMPTY_COUNTS
  const closeModal = () => setModal(null)

  function refresh() {
    list.reload()
    countsRequest.reload()
  }

  async function attempt(action, message) {
    setRunning(true)
    try {
      await action()
      toast.success(message)
    } catch (error) {
      toast.error('No se pudo completar la acción', error.message)
    } finally {
      setRunning(false)
      closeModal()
      refresh()
    }
  }

  async function handleFormSubmit(form) {
    if (modal.user) {
      await adminApi.users.update(modal.user.id, form)
      toast.success('Usuario actualizado')
    } else {
      const created = await adminApi.users.create(form)
      toast.success(`Creaste la cuenta de ${created.displayName}`)
    }
    closeModal()
    refresh()
  }

  async function handleSuspend(reason) {
    const { cancelledClaims } = await adminApi.users.suspend(modal.user.id, reason)
    refresh()
    toast.success(
      `Suspendiste a ${modal.user.displayName}`,
      cancelledClaims > 0 ? `Se cancelaron ${pluralize(cancelledClaims, 'reserva activa', 'reservas activas')}.` : undefined,
    )
    closeModal()
  }

  const confirmations = modal?.user && {
    role: {
      title: modal.user.role === ROLES.ADMIN ? '¿Quitar permisos de administrador?' : '¿Hacer administrador?',
      message:
        modal.user.role === ROLES.ADMIN
          ? `${modal.user.displayName} pasa a ser coleccionista y deja de ver el panel de administración.`
          : `${modal.user.displayName} va a poder gestionar usuarios, moderar publicaciones y el catálogo.`,
      confirmLabel: modal.user.role === ROLES.ADMIN ? 'Quitar permisos' : 'Hacer administrador',
      danger: modal.user.role === ROLES.ADMIN,
      onConfirm: () =>
        attempt(
          () => adminApi.users.setRole(modal.user.id, modal.user.role === ROLES.ADMIN ? ROLES.COLECCIONISTA : ROLES.ADMIN),
          'Rol actualizado',
        ),
    },
    reactivate: {
      title: `¿Reactivar a ${modal.user.displayName}?`,
      message: 'Va a poder ingresar otra vez y sus publicaciones vuelven a mostrarse en Explorar.',
      confirmLabel: 'Reactivar',
      onConfirm: () => attempt(() => adminApi.users.reactivate(modal.user.id), 'Cuenta reactivada'),
    },
    delete: {
      title: `¿Eliminar a ${modal.user.displayName}?`,
      message: 'Se borran su cuenta, su álbum, sus publicaciones y sus chats. Esta acción no se puede deshacer.',
      confirmLabel: 'Eliminar definitivamente',
      danger: true,
      onConfirm: () => attempt(() => adminApi.users.remove(modal.user.id), 'Cuenta eliminada'),
    },
  }[modal.type]

  return (
    <div className={styles.page}>
      <PageHeader
        eyebrow="Administración"
        title="Gestión de usuarios"
        subtitle="Creá cuentas, asigná roles y suspendé a quienes no respeten las normas de la comunidad."
        actions={
          <Button icon={UserPlus} onClick={() => setModal({ type: 'form', user: null })}>
            Nuevo usuario
          </Button>
        }
      />

      <div className={styles.toolbar}>
        <Tabs
          tabs={[
            { value: 'all', label: 'Todos', count: counts.all },
            { value: 'activo', label: 'Activos', count: counts.activo },
            { value: 'suspendido', label: 'Suspendidos', count: counts.suspendido },
            { value: 'admin', label: 'Administradores', count: counts.admin },
          ]}
          value={tab}
          onChange={setTab}
        />
        <div className={styles.toolbarRow}>
          <Input
            icon={Search}
            type="search"
            placeholder="Buscar por nombre, usuario o email..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Buscar usuarios"
            className={styles.search}
          />
          <Select options={SORT_OPTIONS} value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Ordenar" />
        </div>
      </div>

      {list.error && !list.data ? (
        <ErrorState error={list.error} onRetry={list.reload} title="No pudimos cargar los usuarios" />
      ) : list.data === undefined ? (
        <PageLoader />
      ) : users.length === 0 ? (
        <EmptyState icon={UsersRound} title="No hay usuarios que coincidan" description="Probá con otra búsqueda o pestaña." />
      ) : (
        <UsersTable
          users={users}
          currentUserId={currentUser.id}
          onEdit={(user) => setModal({ type: 'form', user })}
          onToggleRole={(user) => setModal({ type: 'role', user })}
          onSuspend={(user) => setModal({ type: 'suspend', user })}
          onReactivate={(user) => setModal({ type: 'reactivate', user })}
          onDelete={(user) => setModal({ type: 'delete', user })}
        />
      )}

      {modal?.type === 'form' && (
        <UserFormModal
          key={modal.user?.id ?? 'new'}
          user={modal.user}
          isSelf={modal.user?.id === currentUser.id}
          onClose={closeModal}
          onSubmit={handleFormSubmit}
        />
      )}
      {modal?.type === 'suspend' && <SuspendModal user={modal.user} onClose={closeModal} onConfirm={handleSuspend} />}
      <ConfirmDialog open={Boolean(confirmations)} onClose={() => !running && closeModal()} loading={running} {...confirmations} />
    </div>
  )
}
