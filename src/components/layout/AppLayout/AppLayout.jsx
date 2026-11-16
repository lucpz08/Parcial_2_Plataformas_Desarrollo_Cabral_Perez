import { Suspense, useState } from 'react'
import { Outlet, ScrollRestoration } from 'react-router'
import { cx } from '@/utils/cx'
import { PageLoader } from '../PageLoader/PageLoader'
import { Sidebar } from '../Sidebar/Sidebar'
import { Topbar } from '../Topbar/Topbar'
import styles from './AppLayout.module.css'

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className={styles.layout}>
      <a href="#contenido" className={styles.skipLink}>
        Saltar al contenido
      </a>
      <Sidebar open={sidebarOpen} onNavigate={() => setSidebarOpen(false)} />
      <div
        className={cx(styles.backdrop, sidebarOpen && styles.backdropVisible)}
        onClick={() => setSidebarOpen(false)}
        aria-hidden
      />
      <div className={styles.main}>
        <Topbar onMenuClick={() => setSidebarOpen(true)} />
        <main id="contenido" className={styles.content} tabIndex={-1}>
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>
        <footer className={styles.footer}>
          <span>Riolup TCG · Parcial 2 · Plataformas de Desarrollo · Cabral & Pérez</span>
          <span>Los datos de esta demo se guardan solo en tu navegador.</span>
        </footer>
      </div>
      <ScrollRestoration />
    </div>
  )
}
