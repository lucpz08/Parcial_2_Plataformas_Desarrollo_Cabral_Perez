import { api } from './client'

export const listingsApi = {
  async search(filters = {}) {
    return (await api.get('/listings', { query: filters })).results
  },

  async summary() {
    return (await api.get('/listings/summary')).result
  },

  async get(id) {
    return (await api.get(`/listings/${id}`)).result
  },

  async myWantedCardIds() {
    return (await api.get('/listings/my-wanted')).results
  },

  async publishFromCollection({ intent, description, province, entries }) {
    return (await api.post('/listings/bulk', { intent, description, province, entries })).results
  },

  async createWanted({ cardId, price, description, province }) {
    return (await api.post('/listings/wanted', { cardId, price, description, province })).result
  },

  async update(id, { intent, price, description, province }) {
    return (await api.put(`/listings/${id}`, { intent, price, description, province })).result
  },

  async close(id) {
    return (await api.patch(`/listings/${id}/close`)).result
  },

  async report(id, { reason, details }) {
    return (await api.post(`/listings/${id}/reports`, { reason, details })).result
  },
}
