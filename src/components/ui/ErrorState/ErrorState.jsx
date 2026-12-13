import { RotateCw, WifiOff } from 'lucide-react'
import { Button } from '../Button/Button'
import { EmptyState } from '../EmptyState/EmptyState'

export function ErrorState({ error, onRetry, title = 'No pudimos cargar esta sección' }) {
  return (
    <EmptyState
      icon={WifiOff}
      title={title}
      description={error?.message ?? 'Ocurrió un error inesperado. Probá de nuevo.'}
      action={
        onRetry && (
          <Button variant="outline" icon={RotateCw} onClick={onRetry}>
            Reintentar
          </Button>
        )
      }
    />
  )
}
