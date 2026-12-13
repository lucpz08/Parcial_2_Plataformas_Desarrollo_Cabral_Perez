import { api } from './client'

export const chatsApi = {
  async list() {
    return (await api.get('/chats')).results
  },

  async unreadCount() {
    return (await api.get('/chats/unread-count')).result.total
  },

  async contacts(query = '') {
    return (await api.get('/chats/contacts', { query: { query } })).results
  },

  async open({ peerId, listingId = null }) {
    return (await api.post('/chats', { peerId, listingId })).result
  },

  async get(id) {
    return (await api.get(`/chats/${id}`)).result
  },

  async markAsRead(id) {
    return (await api.patch(`/chats/${id}/read`)).result.updated
  },

  async send(id, body) {
    return (await api.post(`/chats/${id}/messages`, { body })).result
  },
}
