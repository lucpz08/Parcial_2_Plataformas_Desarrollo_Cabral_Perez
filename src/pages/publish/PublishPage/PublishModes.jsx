import { Link, useNavigate } from 'react-router'
import { ArrowLeft, PackageX, SearchX } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader/PageHeader'
import { PageLoader } from '@/components/layout/PageLoader/PageLoader'
import { Alert, Button, EmptyState, ErrorState } from '@/components/ui'
import { useApi } from '@/hooks/useApi'
import { useToast } from '@/hooks/useToast'
import { cardsApi } from '@/services/api/cards'
import { collectionApi } from '@/services/api/collection'
import { listingsApi } from '@/services/api/listings'
import { pluralize } from '@/utils/format'
import { ListingForm } from './ListingForm'

function BackButton({ onClick, to, children }) {
  const props = to ? { as: Link, to } : { onClick }
  return (
    <Button variant="ghost" icon={ArrowLeft} {...props}>
      {children}
    </Button>
  )
}

function LoadingState({ header, request }) {
  return (
    <>
      {header}
      {request.error ? <ErrorState error={request.error} onRetry={request.reload} /> : <PageLoader />}
    </>
  )
}

export function CollectionMode({ itemIds, user, onPublished, onBack }) {
  const toast = useToast()
  const collection = useApi(() => collectionApi.list(), [])
  const items = collection.data ?? []
  const selected = itemIds.map((id) => items.find((item) => item.id === id)).filter(Boolean)
  const publishable = selected.filter((item) => item.card && !item.openListing)
  const skipped = itemIds.length - publishable.length

  const header = (
    <PageHeader
      eyebrow="Publicar"
      title={publishable.length > 1 ? `Publicar ${publishable.length} cartas` : 'Publicar carta'}
      subtitle="Elegí si las vendés o las cambiás. Vas a poder editarlas mientras estén disponibles."
      actions={<BackButton onClick={onBack}>Elegir otras</BackButton>}
    />
  )

  if (collection.data === undefined) return <LoadingState header={header} request={collection} />

  if (publishable.length === 0) {
    return (
      <>
        {header}
        <EmptyState
          icon={PackageX}
          title="No hay cartas para publicar"
          description="Las cartas elegidas ya están publicadas o no forman parte de tu álbum."
          action={
            <Button as={Link} to="/album">
              Ir a mi álbum
            </Button>
          }
        />
      </>
    )
  }

  const entries = publishable.map((item) => ({ key: item.id, card: item.card, collectionItem: item }))

  async function handleSubmit(values) {
    const created = await listingsApi.publishFromCollection({
      intent: values.intent,
      description: values.description,
      province: values.province,
      entries: entries.map((entry) => ({ collectionItemId: entry.key, price: values.prices[entry.key] })),
    })
    toast.success(created.length > 1 ? `¡Publicaste ${created.length} cartas!` : '¡Carta publicada!')
    onPublished(created)
  }

  return (
    <>
      {header}
      {skipped > 0 && (
        <Alert tone="warning" title={`${pluralize(skipped, 'carta quedó afuera', 'cartas quedaron afuera')}`}>
          Ya tenían una publicación activa o no están en tu álbum.
        </Alert>
      )}
      <ListingForm
        key={entries.map((entry) => entry.key).join()}
        entries={entries}
        allowedIntents={['vender', 'cambiar']}
        initialValues={{ intent: 'vender', prices: {}, description: '', province: user.province ?? '' }}
        seller={user}
        submitLabel={entries.length > 1 ? `Publicar ${entries.length} cartas` : 'Publicar carta'}
        onSubmit={handleSubmit}
        onCancel={onBack}
      />
    </>
  )
}

async function loadWanted(cardId) {
  const [card, wantedIds] = await Promise.all([
    cardsApi.get(cardId).catch((error) => {
      if (error.status === 404) return null
      throw error
    }),
    listingsApi.myWantedCardIds(),
  ])
  return { card, alreadyWanted: Boolean(card) && wantedIds.includes(card.id) }
}

export function WantedMode({ cardId, user, onPublished, onBack }) {
  const toast = useToast()
  const request = useApi(() => loadWanted(cardId), [cardId])

  const header = (
    <PageHeader
      eyebrow="Publicar"
      title="Publicar que buscás una carta"
      subtitle="Quienes la tengan van a poder ofrecértela desde Explorar."
      actions={<BackButton onClick={onBack}>Elegir otra</BackButton>}
    />
  )

  if (request.data === undefined) return <LoadingState header={header} request={request} />

  const { card, alreadyWanted } = request.data

  if (!card || !card.active) {
    return (
      <>
        {header}
        <EmptyState
          icon={SearchX}
          title="No encontramos esa carta"
          description="Puede que ya no esté en el catálogo de Riolup."
          action={<Button onClick={onBack}>Buscar otra carta</Button>}
        />
      </>
    )
  }

  async function handleSubmit(values) {
    const listing = await listingsApi.createWanted({
      cardId: card.id,
      price: values.prices[card.id],
      description: values.description,
      province: values.province,
    })
    toast.success('¡Publicaste que buscás esta carta!')
    onPublished([listing])
  }

  return (
    <>
      {header}
      {alreadyWanted && (
        <Alert tone="warning" title="Ya estás buscando esta carta">
          Tenés una publicación activa para {card.name}. Podés editarla desde su detalle en lugar de crear otra.
        </Alert>
      )}
      <ListingForm
        key={card.id}
        entries={[{ key: card.id, card, collectionItem: null }]}
        allowedIntents={['busco']}
        initialValues={{ intent: 'busco', prices: {}, description: '', province: user.province ?? '' }}
        seller={user}
        submitLabel="Publicar búsqueda"
        onSubmit={handleSubmit}
        onCancel={onBack}
      />
    </>
  )
}

export function EditMode({ listingId, user }) {
  const navigate = useNavigate()
  const toast = useToast()
  const request = useApi(() => listingsApi.get(listingId), [listingId])
  const listing = request.data && String(request.data.id) === listingId ? request.data : null
  const detailPath = `/explorar/${listingId}`

  const header = (
    <PageHeader
      eyebrow="Publicar"
      title="Editar publicación"
      subtitle="Los cambios se ven al instante en Explorar."
      actions={<BackButton to={listing ? detailPath : '/explorar'}>Volver</BackButton>}
    />
  )

  if (request.error && request.error.status !== 404) return <LoadingState header={header} request={request} />
  if (!listing && request.loading) return <LoadingState header={header} request={request} />

  if (!listing || listing.userId !== user.id) {
    return (
      <>
        {header}
        <EmptyState
          icon={PackageX}
          title="No podés editar esta publicación"
          description="No existe o pertenece a otro coleccionista."
          action={
            <Button as={Link} to="/explorar">
              Ir a Explorar
            </Button>
          }
        />
      </>
    )
  }

  if (listing.status !== 'disponible') {
    return (
      <>
        {header}
        <Alert tone="warning" title="Esta publicación ya no se puede editar">
          Solo se editan publicaciones disponibles. Si está reservada, liberá la reserva desde el detalle.
        </Alert>
        <div>
          <Button as={Link} to={detailPath}>
            Ver publicación
          </Button>
        </div>
      </>
    )
  }

  async function handleSubmit(values) {
    await listingsApi.update(listing.id, {
      intent: values.intent,
      price: values.prices[listing.id],
      description: values.description,
      province: values.province,
    })
    toast.success('Publicación actualizada')
    navigate(detailPath)
  }

  return (
    <>
      {header}
      <ListingForm
        key={listing.id}
        entries={[{ key: listing.id, card: listing.card, collectionItem: listing.collectionItem }]}
        allowedIntents={listing.collectionItemId ? ['vender', 'cambiar'] : ['busco']}
        initialValues={{
          intent: listing.intent,
          prices: { [listing.id]: listing.price != null ? String(listing.price) : '' },
          description: listing.description ?? '',
          province: listing.province ?? '',
        }}
        seller={user}
        submitLabel="Guardar cambios"
        onSubmit={handleSubmit}
        onCancel={() => navigate(detailPath)}
      />
    </>
  )
}
