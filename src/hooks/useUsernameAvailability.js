import { useEffect, useState } from 'react'
import { authService } from '@/services/auth'
import { isValidUsername } from '@/utils/validation'

const DEBOUNCE_MS = 350

export function useUsernameAvailability(username) {
  const normalized = username.trim().toLowerCase()
  const checkable = isValidUsername(normalized)
  const [result, setResult] = useState({ username: '', available: null })

  useEffect(() => {
    if (!checkable) return undefined
    let active = true
    const timer = setTimeout(() => {
      authService
        .isUsernameAvailable(normalized)
        .then((available) => {
          if (active) setResult({ username: normalized, available })
        })
        .catch(() => {
          if (active) setResult({ username: normalized, available: null })
        })
    }, DEBOUNCE_MS)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [normalized, checkable])

  if (!checkable) return { status: 'invalid' }
  if (result.username !== normalized) return { status: 'checking' }
  if (result.available === null) return { status: 'unknown' }
  return { status: result.available ? 'available' : 'taken' }
}
