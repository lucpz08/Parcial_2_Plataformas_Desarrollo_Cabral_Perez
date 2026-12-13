import { api } from './client'

export const collectionApi = {
  async list() {
    return (await api.get('/collection')).results
  },

  async stats() {
    return (await api.get('/collection/stats')).result
  },

  async valuation() {
    return (await api.get('/collection/valuation')).result
  },

  async add({ cardId, condition, language, quantity, notes, requestVerification }) {
    const data = await api.post('/collection', { cardId, condition, language, quantity, notes, requestVerification })
    return { item: data.result, merged: data.merged }
  },

  async removeMany(ids) {
    const { removed, blocked, notFound } = await api.delete('/collection', { body: { ids } })
    return { removed, blocked, notFound }
  },

  async requestVerification(id) {
    return (await api.patch(`/collection/${id}/verification`)).result
  },
}
