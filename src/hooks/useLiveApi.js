import { useEffect } from 'react'
import { DATA_CHANGED_EVENT } from '@/services/api/client'
import { useApi } from './useApi'

const DEFAULT_INTERVAL_MS = 30000

export function useLiveApi(loader, deps = [], { interval = DEFAULT_INTERVAL_MS } = {}) {
  const request = useApi(loader, deps)
  const { reload } = request

  useEffect(() => {
    function handleVisibility() {
      if (document.visibilityState === 'visible') reload()
    }
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') reload()
    }, interval)
    window.addEventListener(DATA_CHANGED_EVENT, reload)
    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      clearInterval(timer)
      window.removeEventListener(DATA_CHANGED_EVENT, reload)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [reload, interval])

  return request
}
