import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/hooks/useTheme'
import { cx } from '@/utils/cx'
import styles from './ThemeToggle.module.css'

export function ThemeToggle({ className }) {
  const { theme, toggleTheme } = useTheme()
  const label = theme === 'dark' ? 'Usar tema claro' : 'Usar tema oscuro'

  return (
    <button type="button" className={cx(styles.toggle, className)} onClick={toggleTheme} aria-label={label} title={label}>
      <Sun size={19} className={cx(styles.icon, theme === 'dark' && styles.visible)} />
      <Moon size={19} className={cx(styles.icon, theme !== 'dark' && styles.visible)} />
    </button>
  )
}
