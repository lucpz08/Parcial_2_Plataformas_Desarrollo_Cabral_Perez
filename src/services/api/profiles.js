import { api } from './client'
import { tokenStorage } from './tokenStorage'

export const profilesApi = {
  async get(userId) {
    return (await api.get(`/users/${userId}/profile`)).result
  },

  async myClaims() {
    return (await api.get('/users/me/claims')).results
  },

  async update({ displayName, username, email, bio, province, city, avatarUrl }) {
    return (await api.put('/users/me', { displayName, username, email, bio, province, city, avatarUrl })).user
  },

  async changePassword({ currentPassword, newPassword }) {
    const data = await api.patch('/users/me/password', { currentPassword, newPassword })
    tokenStorage.replace({ accessToken: data.accessToken, refreshToken: data.refreshToken })
  },
}
