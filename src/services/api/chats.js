import { api } from './client'

export const chatsApi = {
  async open({ peerId, listingId = null }) {
    return (await api.post('/chats', { peerId, listingId })).result
  },
}
