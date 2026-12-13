import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { SESSION_ENDED_EVENT } from '@/services/api/client'
import { authService } from '@/services/auth'
import { useToast } from '@/hooks/useToast'
import { AuthContext } from './AuthContext'

const SESSION_MESSAGES = {
  expired: ['Tu sesión expiró', 'Ingresá de nuevo para continuar.'],
  revoked: ['Tu sesión se cerró', 'Volvé a ingresar con tu cuenta.'],
  suspended: ['Tu cuenta fue suspendida', 'Contactá al equipo de Riolup para más información.'],
}

export function AuthProvider({ children }) {
  const toast = useToast()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => authService.hasSession())
  const userRef = useRef(null)

  useEffect(() => {
    userRef.current = user
  }, [user])

  useEffect(() => {
    if (!authService.hasSession()) return undefined
    let active = true
    authService
      .me()
      .then((sessionUser) => {
        if (active) setUser(sessionUser)
      })
      .catch(() => {
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    function handleSessionEnded(event) {
      if (userRef.current) {
        const [title, description] = SESSION_MESSAGES[event.detail?.reason] ?? SESSION_MESSAGES.revoked
        toast.error(title, description)
      }
      setUser(null)
    }
    window.addEventListener(SESSION_ENDED_EVENT, handleSessionEnded)
    return () => window.removeEventListener(SESSION_ENDED_EVENT, handleSessionEnded)
  }, [toast])

  const login = useCallback(async (email, password, remember) => {
    const loggedUser = await authService.login(email, password, remember)
    setUser(loggedUser)
    return loggedUser
  }, [])

  const register = useCallback(async (data) => {
    const newUser = await authService.register(data)
    setUser(newUser)
    return newUser
  }, [])

  const logout = useCallback(() => {
    authService.logout()
    setUser(null)
  }, [])

  const refreshUser = useCallback(async () => {
    const sessionUser = await authService.me()
    setUser(sessionUser)
    return sessionUser
  }, [])

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, loading, login, register, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
