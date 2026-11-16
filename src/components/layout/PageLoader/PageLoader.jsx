import { Spinner } from '@/components/ui'
import styles from './PageLoader.module.css'

export function PageLoader() {
  return (
    <div className={styles.loader}>
      <Spinner size={32} label="Cargando la página" />
    </div>
  )
}
