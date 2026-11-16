import { useEffect, useMemo, useState } from 'react'
import { usePersistentState } from '@/hooks/usePersistentState'
import { ThemeContext } from './ThemeContext'

const DARK_QUERY = '(prefers-color-scheme: dark)'
const THEME_COLORS = { light: '#5B3DE8', dark: '#13111f' }

function getSystemDark() {
  try {
    return window.matchMedia(DARK_QUERY).matches
  } catch {
    return false
  }
}

export function ThemeProvider({ children }) {
  const [preference, setPreference] = usePersistentState('theme', 'system')
  const [systemDark, setSystemDark] = useState(getSystemDark)
  const theme = preference === 'system' ? (systemDark ? 'dark' : 'light') : preference

  useEffect(() => {
    const media = window.matchMedia?.(DARK_QUERY)
    if (!media) return
    const handleChange = (event) => setSystemDark(event.matches)
    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme])
  }, [theme])

  const value = useMemo(
    () => ({
      theme,
      preference,
      setPreference,
      toggleTheme: () => setPreference(theme === 'dark' ? 'light' : 'dark'),
    }),
    [theme, preference, setPreference],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
