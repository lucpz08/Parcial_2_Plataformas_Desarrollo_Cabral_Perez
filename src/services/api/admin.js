import { api } from './client'

export const adminApi = {
  async dashboard() {
    return (await api.get('/admin/dashboard')).result
  },

  users: {
    async list(filters = {}) {
      return (await api.get('/admin/users', { query: filters })).results
    },

    async counts() {
      return (await api.get('/admin/users/counts')).result
    },

    async create(data) {
      return (await api.post('/admin/users', data)).result
    },

    async update(id, data) {
      return (await api.put(`/admin/users/${id}`, data)).result
    },

    async setRole(id, role) {
      return (await api.patch(`/admin/users/${id}/role`, { role })).result
    },

    async suspend(id, reason) {
      return (await api.patch(`/admin/users/${id}/suspend`, { reason })).result
    },

    async reactivate(id) {
      return (await api.patch(`/admin/users/${id}/reactivate`)).result
    },

    async remove(id) {
      await api.delete(`/admin/users/${id}`)
    },
  },

  moderation: {
    async counts() {
      return (await api.get('/admin/moderation/counts')).result
    },

    async verifications() {
      return (await api.get('/admin/moderation/verifications')).result
    },

    async approveVerification(id) {
      return (await api.patch(`/admin/moderation/verifications/${id}/approve`)).result
    },

    async rejectVerification(id, note) {
      return (await api.patch(`/admin/moderation/verifications/${id}/reject`, { note })).result
    },

    async reports() {
      return (await api.get('/admin/moderation/reports')).results
    },

    async dismissReports(listingId) {
      return (await api.patch(`/admin/moderation/listings/${listingId}/dismiss-reports`)).result.dismissed
    },

    async takeDown(listingId, reason) {
      return (await api.patch(`/admin/moderation/listings/${listingId}/take-down`, { reason })).result
    },

    async listings({ query = '', onlyFlagged = false } = {}) {
      return (await api.get('/admin/moderation/listings', { query: { query, flagged: onlyFlagged } })).results
    },

    async staleReservations() {
      return (await api.get('/admin/moderation/stale-reservations')).results
    },

    async releaseReservation(claimId) {
      await api.patch(`/admin/moderation/claims/${claimId}/release`)
    },
  },

  cards: {
    async list(filters = {}) {
      return (await api.get('/admin/cards', { query: filters })).results
    },

    async stats() {
      return (await api.get('/admin/cards/stats')).result
    },

    async create(data) {
      return (await api.post('/admin/cards', data)).result
    },

    async update(id, data) {
      return (await api.put(`/admin/cards/${id}`, data)).result
    },

    async setActive(id, active) {
      return (await api.patch(`/admin/cards/${id}/active`, { active })).result
    },

    async remove(id) {
      await api.delete(`/admin/cards/${id}`)
    },

    async adjustPrices({ setId, percent }) {
      return (await api.post('/admin/cards/adjust-prices', { setId, percent })).updated
    },
  },
}
