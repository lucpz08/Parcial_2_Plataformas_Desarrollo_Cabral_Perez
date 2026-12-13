import { api } from './client'

export const claimsApi = {
  async claim(listingId) {
    return (await api.post(`/listings/${listingId}/claim`)).result
  },

  async cancel(id) {
    return (await api.patch(`/claims/${id}/cancel`)).result
  },

  async complete(id) {
    return (await api.patch(`/claims/${id}/complete`)).result
  },

  async feedback(id) {
    return (await api.get(`/claims/${id}/feedback`)).result
  },

  async review(id, { rating, tags, comment }) {
    return (await api.post(`/claims/${id}/reviews`, { rating, tags, comment })).result
  },
}
