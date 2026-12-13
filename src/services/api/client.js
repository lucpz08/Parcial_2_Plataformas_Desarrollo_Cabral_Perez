import { tokenStorage } from './tokenStorage'

const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:8888/api').replace(/\/$/, '')

export const SESSION_ENDED_EVENT = 'riolup-tcg:session-ended'
export const DATA_CHANGED_EVENT = 'riolup-tcg:data-changed'

export class ApiError extends Error {
  constructor(message, { status = 0, field, code } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.field = field
    this.code = code
  }
}

let pendingRefresh = null

function buildUrl(path, query = {}) {
  const url = new URL(`${API_URL}${path}`)
  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '' || value === false) return
    url.searchParams.set(key, value === true ? '1' : String(value))
  })
  return url
}

async function send(method, path, { body, query, token } = {}) {
  let response
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError('No pudimos conectarnos con el servidor. Revisá que la API esté corriendo.')
  }
  const data = await response.json().catch(() => ({}))
  return { response, data }
}

function endSession(reason) {
  tokenStorage.clear()
  window.dispatchEvent(new CustomEvent(SESSION_ENDED_EVENT, { detail: { reason } }))
}

function refreshAccessToken() {
  if (!pendingRefresh) {
    pendingRefresh = (async () => {
      const refreshToken = tokenStorage.getRefreshToken()
      if (!refreshToken) return null
      const { response, data } = await send('GET', '/auth/refresh-token', { token: refreshToken })
      if (!response.ok) return null
      tokenStorage.setAccessToken(data.accessToken)
      return data.accessToken
    })().finally(() => {
      pendingRefresh = null
    })
  }
  return pendingRefresh
}

async function request(method, path, { auth = true, ...options } = {}) {
  const accessToken = auth ? tokenStorage.getAccessToken() : null
  let { response, data } = await send(method, path, { ...options, token: accessToken })

  if (accessToken && response.status === 401 && data.code === 'TOKEN_EXPIRED') {
    const renewed = await refreshAccessToken()
    if (!renewed) {
      endSession('expired')
      throw new ApiError('Tu sesión expiró. Ingresá de nuevo.', { status: 401, code: 'SESSION_EXPIRED' })
    }
    ;({ response, data } = await send(method, path, { ...options, token: renewed }))
  }

  if (!response.ok) {
    if (accessToken && response.status === 401) endSession('revoked')
    if (data.code === 'ACCOUNT_SUSPENDED') endSession('suspended')
    throw new ApiError(data.message ?? 'Ocurrió un error inesperado. Probá de nuevo.', {
      status: response.status,
      field: data.field,
      code: data.code,
    })
  }
  if (method !== 'GET') window.dispatchEvent(new CustomEvent(DATA_CHANGED_EVENT, { detail: { method, path } }))
  return data
}

export const api = {
  get: (path, options) => request('GET', path, options),
  post: (path, body, options) => request('POST', path, { ...options, body }),
  put: (path, body, options) => request('PUT', path, { ...options, body }),
  patch: (path, body, options) => request('PATCH', path, { ...options, body }),
  delete: (path, options) => request('DELETE', path, options),
}
