import { api } from './client'

export const notificationsApi = {
  async list() {
    const { results, unreadCount } = await api.get('/notifications')
    return { notifications: results, unreadCount }
  },

  async markAllSeen() {
    await api.patch('/notifications/seen')
  },
}
