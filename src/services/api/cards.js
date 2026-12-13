import { api } from './client'

export const cardsApi = {
  async search(filters = {}) {
    return (await api.get('/cards', { query: filters })).results
  },

  async sets() {
    return (await api.get('/cards/sets')).results
  },

  async get(id) {
    return (await api.get(`/cards/${id}`)).result
  },
}
