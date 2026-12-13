import { api } from './client'

export const matchesApi = {
  async get() {
    return (await api.get('/matches')).result
  },

  async count() {
    return (await api.get('/matches/count')).result.total
  },
}
