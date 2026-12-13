const SESSION_KEY = 'riolup-tcg:session'

function read(storage) {
  try {
    const raw = storage.getItem(SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function write(storage, session) {
  try {
    storage.setItem(SESSION_KEY, JSON.stringify(session))
  } catch {
    return
  }
}

function findSession() {
  const persistent = read(localStorage)
  if (persistent) return { storage: localStorage, session: persistent }
  const temporary = read(sessionStorage)
  if (temporary) return { storage: sessionStorage, session: temporary }
  return null
}

export const tokenStorage = {
  getAccessToken() {
    return findSession()?.session.accessToken ?? null
  },

  getRefreshToken() {
    return findSession()?.session.refreshToken ?? null
  },

  save({ accessToken, refreshToken }, remember = true) {
    tokenStorage.clear()
    write(remember ? localStorage : sessionStorage, { accessToken, refreshToken })
  },

  replace({ accessToken, refreshToken }) {
    const current = findSession()
    write(current?.storage ?? localStorage, { accessToken, refreshToken })
  },

  setAccessToken(accessToken) {
    const current = findSession()
    if (current) write(current.storage, { ...current.session, accessToken })
  },

  clear() {
    try {
      localStorage.removeItem(SESSION_KEY)
      sessionStorage.removeItem(SESSION_KEY)
    } catch {
      return
    }
  },
}
