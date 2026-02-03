import { useState } from 'react'
import { motion } from 'framer-motion'
import { useCigarStore } from '../store/cigarStore'

const strengthColors = {
  mild: '#4CAF50',
  medium: '#C08552',
  full: '#8B0000'
}

export default function CigarCard({ cigar, onSmoke }) {
  const [isEditing, setIsEditing] = useState(false)
  const [editData, setEditData] = useState({})
  const { updateCigar, deleteCigar } = useCigarStore()

  const handleEdit = () => {
    setEditData({
      quantity: cigar.quantity,
      notes: cigar.notes || '',
      location: cigar.location || ''
    })
    setIsEditing(true)
  }

  const handleSave = async () => {
    await updateCigar(cigar.id, editData)
    setIsEditing(false)
  }

  const handleDelete = async () => {
    if (window.confirm(`Delete ${cigar.brand} ${cigar.name}?`)) {
      await deleteCigar(cigar.id)
    }
  }

  return (
    <motion.div
      className="card"
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      {/* Cigar Visual */}
      <div className="cigar-visual">
        <div className="cigar-band" />
      </div>

      {/* Header */}
      <div className="card-header" style={{ marginTop: '1rem' }}>
        <div className="flex flex-between flex-center">
          <h3 className="card-title" style={{ fontSize: '1rem' }}>
            {cigar.brand}
          </h3>
          <span style={{
            background: strengthColors[cigar.strength] || '#666',
            color: 'white',
            padding: '0.25rem 0.5rem',
            borderRadius: '4px',
            fontSize: '0.7rem',
            textTransform: 'uppercase'
          }}>
            {cigar.strength || 'Unknown'}
          </span>
        </div>
        <p style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
          {cigar.name}
        </p>
      </div>

      {/* Details */}
      <div style={{ fontSize: '0.8rem', lineHeight: 1.8 }}>
        {cigar.vitola && (
          <p><strong>Vitola:</strong> {cigar.vitola}</p>
        )}
        {cigar.origin && (
          <p><strong>Origin:</strong> {cigar.origin}</p>
        )}
        {cigar.wrapper && (
          <p><strong>Wrapper:</strong> {cigar.wrapper}</p>
        )}
        {cigar.location && (
          <p><strong>Location:</strong> {cigar.location}</p>
        )}
        {cigar.price > 0 && (
          <p><strong>Price:</strong> ${cigar.price.toFixed(2)}</p>
        )}
      </div>

      {/* Quantity */}
      {isEditing ? (
        <div style={{ marginTop: '1rem' }}>
          <div className="form-group">
            <label>Quantity</label>
            <input
              type="number"
              min="0"
              value={editData.quantity}
              onChange={(e) => setEditData({ ...editData, quantity: parseInt(e.target.value) || 0 })}
            />
          </div>
          <div className="form-group">
            <label>Notes</label>
            <textarea
              rows="2"
              value={editData.notes}
              onChange={(e) => setEditData({ ...editData, notes: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Location</label>
            <input
              type="text"
              value={editData.location}
              onChange={(e) => setEditData({ ...editData, location: e.target.value })}
            />
          </div>
          <div className="flex gap-sm">
            <button className="btn btn-primary" onClick={handleSave}>Save</button>
            <button className="btn btn-secondary" onClick={() => setIsEditing(false)}>Cancel</button>
          </div>
        </div>
      ) : (
        <>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: '1rem',
            padding: '1rem',
            background: 'rgba(0,0,0,0.2)',
            borderRadius: '4px'
          }}>
            <span style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '2rem',
              color: 'var(--gold)'
            }}>
              {cigar.quantity}
            </span>
            <span style={{ marginLeft: '0.5rem', fontSize: '0.875rem' }}>
              in stock
            </span>
          </div>

          {cigar.notes && (
            <p style={{
              marginTop: '0.75rem',
              fontSize: '0.8rem',
              fontStyle: 'italic',
              opacity: 0.8
            }}>
              "{cigar.notes}"
            </p>
          )}

          {/* Actions */}
          <div className="flex gap-sm" style={{ marginTop: '1rem' }}>
            <motion.button
              className="btn btn-smoke"
              onClick={onSmoke}
              disabled={cigar.quantity < 1}
              whileHover={{ scale: cigar.quantity > 0 ? 1.05 : 1 }}
              whileTap={{ scale: cigar.quantity > 0 ? 0.95 : 1 }}
              style={{
                flex: 1,
                opacity: cigar.quantity < 1 ? 0.5 : 1,
                cursor: cigar.quantity < 1 ? 'not-allowed' : 'pointer'
              }}
            >
              Smoke One
            </motion.button>
            <button className="btn btn-secondary" onClick={handleEdit}>
              Edit
            </button>
            <button className="btn btn-danger" onClick={handleDelete}>
              X
            </button>
          </div>
        </>
      )}
    </motion.div>
  )
}
