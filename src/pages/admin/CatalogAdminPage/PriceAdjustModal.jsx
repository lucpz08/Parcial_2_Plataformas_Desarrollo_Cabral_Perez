import { useState } from 'react'
import { TrendingUp } from 'lucide-react'
import { Button, Field, Input, Modal, Select } from '@/components/ui'
import { useApi } from '@/hooks/useApi'
import { adminApi } from '@/services/api/admin'
import { formatPrice, pluralize } from '@/utils/format'
import { adjustedPrice } from './catalogForm'
import styles from './CatalogAdminPage.module.css'

const PRESETS = [-10, 5, 10, 25]

export function PriceAdjustModal({ sets, onClose, onSubmit }) {
  const [setId, setSetId] = useState('')
  const [percent, setPercent] = useState('10')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const value = Number(percent)
  const affectedRequest = useApi(() => adminApi.cards.list({ setId }), [setId])
  const affected = affectedRequest.data ?? []
  const safePercent = Number.isFinite(value) ? value : 0
  const sample = affected.slice(0, 4)

  async function handleConfirm() {
    setSaving(true)
    setError('')
    try {
      await onSubmit({ setId, percent })
    } catch (submitError) {
      setError(submitError.message)
      setSaving(false)
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Ajustar precios de referencia"
      description="Útil cuando cambia el mercado o la cotización. Se redondea a miles."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button icon={TrendingUp} onClick={handleConfirm} loading={saving} disabled={affectedRequest.data === undefined}>
            Aplicar a {pluralize(affected.length, 'carta', 'cartas')}
          </Button>
        </>
      }
    >
      <div className={styles.adjust}>
        <div className={styles.formGrid}>
          <Field label="Expansión">
            <Select
              options={sets.map((set) => ({ value: set.id, label: set.name }))}
              placeholder="Todo el catálogo"
              value={setId}
              onChange={(event) => setSetId(event.target.value)}
            />
          </Field>
          <Field label="Variación (%)" error={error}>
            <Input
              type="number"
              step="1"
              value={percent}
              onChange={(event) => {
                setPercent(event.target.value)
                setError('')
              }}
            />
          </Field>
        </div>
        <div className={styles.presets}>
          {PRESETS.map((preset) => (
            <button key={preset} type="button" onClick={() => setPercent(String(preset))}>
              {preset > 0 ? `+${preset}` : preset}%
            </button>
          ))}
        </div>

        <div className={styles.adjustPreview}>
          <span className="label">Vista previa</span>
          <ul>
            {sample.map((card) => (
              <li key={card.id}>
                <span>{card.name}</span>
                <span className={styles.muted}>{formatPrice(card.referencePrice)}</span>
                <span>→</span>
                <strong>{formatPrice(adjustedPrice(card.referencePrice, safePercent))}</strong>
              </li>
            ))}
          </ul>
          {affected.length > sample.length && (
            <span className={styles.muted}>y {pluralize(affected.length - sample.length, 'carta más', 'cartas más')}</span>
          )}
        </div>
      </div>
    </Modal>
  )
}
