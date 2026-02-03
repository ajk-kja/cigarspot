import { useState } from 'react'
import { motion } from 'framer-motion'
import { useCigarStore } from '../store/cigarStore'

export default function AddCigarModal({ onClose }) {
  const { addCigar } = useCigarStore()
  const [formData, setFormData] = useState({
    brand: '',
    name: '',
    vitola: '',
    origin: '',
    wrapper: '',
    strength: 'medium',
    quantity: 1,
    notes: '',
    location: '',
    price: ''
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await addCigar({
        ...formData,
        price: formData.price ? parseFloat(formData.price) : null,
        quantity: parseInt(formData.quantity) || 1
      })
      onClose()
    } catch (error) {
      console.error('Failed to add cigar:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field) => (e) => {
    setFormData({ ...formData, [field]: e.target.value })
  }

  return (
    <motion.div
      className="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="modal"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>Add New Cigar</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Required Fields */}
          <div className="form-row">
            <div className="form-group">
              <label>Brand *</label>
              <input
                type="text"
                required
                value={formData.brand}
                onChange={handleChange('brand')}
                placeholder="e.g., Padron"
              />
            </div>
            <div className="form-group">
              <label>Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={handleChange('name')}
                placeholder="e.g., 1964 Anniversary"
              />
            </div>
          </div>

          {/* Details */}
          <div className="form-row">
            <div className="form-group">
              <label>Vitola</label>
              <input
                type="text"
                value={formData.vitola}
                onChange={handleChange('vitola')}
                placeholder="e.g., Robusto, Toro"
              />
            </div>
            <div className="form-group">
              <label>Origin</label>
              <input
                type="text"
                value={formData.origin}
                onChange={handleChange('origin')}
                placeholder="e.g., Nicaragua, Cuba"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Wrapper</label>
              <input
                type="text"
                value={formData.wrapper}
                onChange={handleChange('wrapper')}
                placeholder="e.g., Maduro, Connecticut"
              />
            </div>
            <div className="form-group">
              <label>Strength</label>
              <select value={formData.strength} onChange={handleChange('strength')}>
                <option value="mild">Mild</option>
                <option value="medium">Medium</option>
                <option value="full">Full</option>
              </select>
            </div>
          </div>

          {/* Inventory */}
          <div className="form-row">
            <div className="form-group">
              <label>Quantity</label>
              <input
                type="number"
                min="1"
                value={formData.quantity}
                onChange={handleChange('quantity')}
              />
            </div>
            <div className="form-group">
              <label>Price per cigar ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.price}
                onChange={handleChange('price')}
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Location</label>
            <input
              type="text"
              value={formData.location}
              onChange={handleChange('location')}
              placeholder="e.g., Top shelf, left side"
            />
          </div>

          <div className="form-group">
            <label>Notes</label>
            <textarea
              rows="3"
              value={formData.notes}
              onChange={handleChange('notes')}
              placeholder="Tasting notes, aging info, etc..."
            />
          </div>

          <div className="flex gap-sm" style={{ marginTop: '1.5rem' }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Adding...' : 'Add to Collection'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
}
