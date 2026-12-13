import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, Search, SearchX } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader/PageHeader'
import { PageLoader } from '@/components/layout/PageLoader/PageLoader'
import { Button, Chip, EmptyState, ErrorState, Input, Select } from '@/components/ui'
import { CARD_TYPES } from '@/data/constants'
import { useApi } from '@/hooks/useApi'
import { useToast } from '@/hooks/useToast'
import { cardsApi } from '@/services/api/cards'
import { collectionApi } from '@/services/api/collection'
import { pluralize } from '@/utils/format'
import { AddToAlbumModal } from './AddToAlbumModal'
import { CatalogCard } from './CatalogCard'
import styles from './CatalogPage.module.css'

export function CatalogPage() {
  const toast = useToast()

  const [query, setQuery] = useState('')
  const [setId, setSetId] = useState('')
  const [type, setType] = useState('')
  const [selectedCard, setSelectedCard] = useState(null)

  const setsRequest = useApi(() => cardsApi.sets(), [])
  const search = useApi(() => cardsApi.search({ query, setId, type, withMarket: true }), [query, setId, type])
  const collection = useApi(() => collectionApi.list(), [])
  const sets = setsRequest.data ?? []
  const cards = search.data ?? []
  const items = collection.data ?? []
  const ownedByCard = items.reduce((totals, item) => {
    totals[item.cardId] = (totals[item.cardId] ?? 0) + item.quantity
    return totals
  }, {})

  function handleAdded(card, { item, merged }) {
    setSelectedCard(null)
    collection.reload()
    search.reload()
    toast.success(
      merged ? 'Cantidad actualizada' : 'Carta agregada al álbum',
      merged
        ? `Ahora tenés ${item.quantity} ${card.name} en ese estado.`
        : `${card.name} ya forma parte de tu colección.`,
    )
  }

  function clearFilters() {
    setQuery('')
    setSetId('')
    setType('')
  }

  return (
    <div className={styles.page}>
      <PageHeader
        eyebrow="Colección"
        title="Catálogo de cartas"
        subtitle="Buscá tus cartas y sumalas a tu álbum. El catálogo lo mantiene el equipo de Riolup."
        actions={
          <Button as={Link} to="/album" variant="outline" icon={ArrowLeft}>
            Volver al álbum
          </Button>
        }
      />

      <div className={styles.filters}>
        <Input
          icon={Search}
          type="search"
          placeholder="Buscá por nombre o expansión..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Buscar en el catálogo"
          autoFocus
        />
        <Select
          options={CARD_TYPES}
          placeholder="Todos los tipos"
          value={type}
          onChange={(event) => setType(event.target.value)}
          aria-label="Filtrar por tipo"
        />
      </div>

      <div className={styles.sets} role="group" aria-label="Filtrar por expansión">
        <Chip selected={!setId} onClick={() => setSetId('')}>
          Todas
        </Chip>
        {sets.map((set) => (
          <Chip key={set.id} selected={setId === set.id} onClick={() => setSetId(setId === set.id ? '' : set.id)}>
            {set.name}
          </Chip>
        ))}
      </div>

      <p className={styles.count}>
        {search.data === undefined ? 'Buscando cartas...' : pluralize(cards.length, 'carta encontrada', 'cartas encontradas')}
      </p>

      {search.error ? (
        <ErrorState error={search.error} onRetry={search.reload} title="No pudimos cargar el catálogo" />
      ) : search.data === undefined ? (
        <PageLoader />
      ) : cards.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No encontramos esa carta"
          description="Probá con otro nombre o quitá los filtros. Si la carta no está en el catálogo, el equipo de Riolup puede sumarla."
          action={
            <Button variant="outline" onClick={clearFilters}>
              Limpiar búsqueda
            </Button>
          }
        />
      ) : (
        <div className={styles.grid}>
          {cards.map((card) => (
            <CatalogCard
              key={card.id}
              card={card}
              ownedQuantity={ownedByCard[card.id] ?? 0}
              market={card.market}
              onAdd={setSelectedCard}
            />
          ))}
        </div>
      )}

      <AddToAlbumModal
        key={selectedCard?.id}
        card={selectedCard}
        items={items}
        onClose={() => setSelectedCard(null)}
        onAdded={handleAdded}
      />
    </div>
  )
}
