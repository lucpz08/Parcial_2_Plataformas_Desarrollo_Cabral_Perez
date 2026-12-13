import { api } from './api/client'
import { tokenStorage } from './api/tokenStorage'

export const authService = {
  hasSession() {
    return Boolean(tokenStorage.getRefreshToken())
  },

  async login(email, password, remember = true) {
    const data = await api.post('/auth/login', { email, password }, { auth: false })
    tokenStorage.save(data, remember)
    return data.user
  },

  async register({ email, password, displayName, username, province, city }) {
    const data = await api.post('/auth/register', { email, password, displayName, username, province, city }, { auth: false })
    tokenStorage.save(data, true)
    return data.user
  },

  async me() {
    const data = await api.get('/auth/me')
    return data.user
  },

  async isUsernameAvailable(username) {
    const data = await api.get('/auth/username-available', { query: { username }, auth: false })
    return data.available
  },

  logout() {
    tokenStorage.clear()
  },
}
