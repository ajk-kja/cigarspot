import { create } from 'zustand'

const API_BASE = '/api'

export const useCigarStore = create((set, get) => ({
  cigars: [],
  humidors: [],
  smokeLog: [],
  loading: false,
  error: null,

  // Fetch all cigars
  fetchCigars: async () => {
    set({ loading: true, error: null })
    try {
      const res = await fetch(`${API_BASE}/cigars`)
      if (!res.ok) throw new Error('Failed to fetch cigars')
      const cigars = await res.json()
      set({ cigars, loading: false })
    } catch (error) {
      set({ error: error.message, loading: false })
    }
  },

  // Add a new cigar
  addCigar: async (cigar) => {
    set({ loading: true, error: null })
    try {
      const res = await fetch(`${API_BASE}/cigars`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cigar)
      })
      if (!res.ok) throw new Error('Failed to add cigar')
      const newCigar = await res.json()
      set(state => ({ cigars: [...state.cigars, newCigar], loading: false }))
      return newCigar
    } catch (error) {
      set({ error: error.message, loading: false })
      throw error
    }
  },

  // Update a cigar
  updateCigar: async (id, updates) => {
    set({ loading: true, error: null })
    try {
      const res = await fetch(`${API_BASE}/cigars/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      })
      if (!res.ok) throw new Error('Failed to update cigar')
      const updated = await res.json()
      set(state => ({
        cigars: state.cigars.map(c => c.id === id ? updated : c),
        loading: false
      }))
      return updated
    } catch (error) {
      set({ error: error.message, loading: false })
      throw error
    }
  },

  // Delete a cigar
  deleteCigar: async (id) => {
    set({ loading: true, error: null })
    try {
      const res = await fetch(`${API_BASE}/cigars/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete cigar')
      set(state => ({
        cigars: state.cigars.filter(c => c.id !== id),
        loading: false
      }))
    } catch (error) {
      set({ error: error.message, loading: false })
      throw error
    }
  },

  // Smoke a cigar
  smokeCigar: async (id, rating = null, notes = null) => {
    set({ loading: true, error: null })
    try {
      const res = await fetch(`${API_BASE}/cigars/${id}/smoke`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cigar_id: id, rating, notes })
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || 'Failed to smoke cigar')
      }
      const log = await res.json()
      // Refresh cigars to get updated quantity
      await get().fetchCigars()
      set(state => ({
        smokeLog: [log, ...state.smokeLog],
        loading: false
      }))
      return log
    } catch (error) {
      set({ error: error.message, loading: false })
      throw error
    }
  },

  // Fetch humidors
  fetchHumidors: async () => {
    try {
      const res = await fetch(`${API_BASE}/humidors`)
      if (!res.ok) throw new Error('Failed to fetch humidors')
      const humidors = await res.json()
      set({ humidors })
    } catch (error) {
      set({ error: error.message })
    }
  },

  // Add humidor
  addHumidor: async (humidor) => {
    try {
      const res = await fetch(`${API_BASE}/humidors`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(humidor)
      })
      if (!res.ok) throw new Error('Failed to add humidor')
      const newHumidor = await res.json()
      set(state => ({ humidors: [...state.humidors, newHumidor] }))
      return newHumidor
    } catch (error) {
      set({ error: error.message })
      throw error
    }
  },

  // Delete humidor
  deleteHumidor: async (id) => {
    try {
      const res = await fetch(`${API_BASE}/humidors/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete humidor')
      set(state => ({ humidors: state.humidors.filter(h => h.id !== id) }))
      await get().fetchCigars() // Refresh to clear humidor references
    } catch (error) {
      set({ error: error.message })
      throw error
    }
  },

  // Fetch smoke log
  fetchSmokeLog: async () => {
    try {
      const res = await fetch(`${API_BASE}/smoke-log`)
      if (!res.ok) throw new Error('Failed to fetch smoke log')
      const smokeLog = await res.json()
      set({ smokeLog })
    } catch (error) {
      set({ error: error.message })
    }
  },

  // Get stats
  getStats: () => {
    const { cigars, smokeLog } = get()
    return {
      totalCigars: cigars.reduce((sum, c) => sum + c.quantity, 0),
      uniqueBrands: new Set(cigars.map(c => c.brand)).size,
      totalSmoked: smokeLog.length,
      totalValue: cigars.reduce((sum, c) => sum + (c.price || 0) * c.quantity, 0)
    }
  },

  clearError: () => set({ error: null })
}))
