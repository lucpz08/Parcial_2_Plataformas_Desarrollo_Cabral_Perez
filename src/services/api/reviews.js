import { api } from './client'

export const reviewsApi = {
  async pending() {
    return (await api.get('/reviews/pending')).results
  },
}
