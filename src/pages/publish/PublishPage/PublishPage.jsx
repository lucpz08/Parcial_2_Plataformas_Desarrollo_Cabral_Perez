import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { useAuth } from '@/hooks/useAuth'
import { CollectionMode, EditMode, WantedMode } from './PublishModes'
import { PublishSuccess } from './PublishSuccess'
import { SourcePicker } from './SourcePicker'
import styles from './PublishPage.module.css'

export function PublishPage() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [published, setPublished] = useState(null)

  const editId = searchParams.get('editar')
  const wantedCardId = searchParams.get('busco')
  const itemIds = (searchParams.get('items') ?? '').split(',').filter(Boolean).map(Number)

  function startOver() {
    setPublished(null)
    setSearchParams({})
  }

  function renderContent() {
    if (published) return <PublishSuccess listings={published} onPublishMore={startOver} />
    if (editId) return <EditMode listingId={editId} user={user} />
    if (wantedCardId) return <WantedMode cardId={wantedCardId} user={user} onPublished={setPublished} onBack={startOver} />
    if (itemIds.length > 0) {
      return <CollectionMode itemIds={itemIds} user={user} onPublished={setPublished} onBack={startOver} />
    }
    return (
      <SourcePicker
        onSelectItems={(ids) => setSearchParams({ items: ids.join(',') })}
        onSelectCard={(cardId) => setSearchParams({ busco: cardId })}
      />
    )
  }

  return <div className={styles.page}>{renderContent()}</div>
}
