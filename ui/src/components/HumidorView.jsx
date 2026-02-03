import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useCigarStore } from '../store/cigarStore'

export default function HumidorView() {
  const { humidors, cigars, addHumidor, deleteHumidor, updateCigar } = useCigarStore()
  const [showAddHumidor, setShowAddHumidor] = useState(false)
  const [selectedHumidor, setSelectedHumidor] = useState(null)
  const [newHumidor, setNewHumidor] = useState({
    name: '',
    type: 'cabinet',
    rows: 5,
    cols: 10,
    description: ''
  })

  const handleAddHumidor = async (e) => {
    e.preventDefault()
    await addHumidor(newHumidor)
    setNewHumidor({ name: '', type: 'cabinet', rows: 5, cols: 10, description: '' })
    setShowAddHumidor(false)
  }

  const getCigarsInHumidor = (humidorId) => {
    return cigars.filter(c => c.humidor_id === humidorId)
  }

  const getCigarAtPosition = (humidorId, row, col) => {
    return cigars.find(c => c.humidor_id === humidorId && c.row === row && c.col === col)
  }

  const unassignedCigars = cigars.filter(c => !c.humidor_id)

  const handleAssignCigar = async (cigarId, humidorId, row, col) => {
    await updateCigar(cigarId, { humidor_id: humidorId, row, col })
  }

  const handleUnassignCigar = async (cigarId) => {
    await updateCigar(cigarId, { humidor_id: null, row: null, col: null })
  }

  return (
    <div>
      {/* Add Humidor Button */}
      <div className="flex flex-between flex-center mb-md">
        <h2>Your Humidors</h2>
        <button
          className="btn btn-primary"
          onClick={() => setShowAddHumidor(true)}
        >
          + Add Humidor
        </button>
      </div>

      {/* Humidor List */}
      {humidors.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">No Humidors</div>
          <p>Add a humidor to organize your collection visually.</p>
        </div>
      ) : (
        <div className="grid grid-2">
          {humidors.map(humidor => (
            <motion.div
              key={humidor.id}
              className="card"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <div className="card-header flex flex-between flex-center">
                <div>
                  <h3 className="card-title">{humidor.name}</h3>
                  <p style={{ fontSize: '0.75rem', opacity: 0.7, marginTop: '0.25rem' }}>
                    {humidor.type.charAt(0).toUpperCase() + humidor.type.slice(1)} &bull; {humidor.rows}x{humidor.cols}
                  </p>
                </div>
                <div className="flex gap-sm">
                  <button
                    className="btn btn-secondary"
                    onClick={() => setSelectedHumidor(selectedHumidor === humidor.id ? null : humidor.id)}
                  >
                    {selectedHumidor === humidor.id ? 'Close' : 'Open'}
                  </button>
                  <button
                    className="btn btn-danger"
                    onClick={() => deleteHumidor(humidor.id)}
                  >
                    X
                  </button>
                </div>
              </div>

              {humidor.description && (
                <p style={{ fontSize: '0.8rem', opacity: 0.8, marginBottom: '1rem' }}>
                  {humidor.description}
                </p>
              )}

              <p style={{ fontSize: '0.875rem' }}>
                <strong>{getCigarsInHumidor(humidor.id).length}</strong> cigars stored
              </p>

              {/* Humidor Grid */}
              <AnimatePresence>
                {selectedHumidor === humidor.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    style={{ marginTop: '1rem' }}
                  >
                    <div
                      className="humidor-grid"
                      style={{
                        gridTemplateColumns: `repeat(${humidor.cols}, 1fr)`,
                        gridTemplateRows: `repeat(${humidor.rows}, 1fr)`
                      }}
                    >
                      {Array.from({ length: humidor.rows }).map((_, row) =>
                        Array.from({ length: humidor.cols }).map((_, col) => {
                          const cigar = getCigarAtPosition(humidor.id, row, col)
                          return (
                            <motion.div
                              key={`${row}-${col}`}
                              className={`humidor-slot ${cigar ? 'occupied' : ''}`}
                              whileHover={{ scale: 1.05 }}
                              onClick={() => {
                                if (cigar) {
                                  if (window.confirm(`Remove ${cigar.brand} ${cigar.name} from humidor?`)) {
                                    handleUnassignCigar(cigar.id)
                                  }
                                }
                              }}
                              title={cigar ? `${cigar.brand} ${cigar.name}` : `Empty slot (${row + 1}, ${col + 1})`}
                            >
                              {cigar && (
                                <div
                                  style={{
                                    width: '80%',
                                    height: '60%',
                                    background: 'linear-gradient(to bottom, #C08552, #8B4513, #5D3A1A)',
                                    borderRadius: '2px'
                                  }}
                                />
                              )}
                            </motion.div>
                          )
                        })
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      )}

      {/* Unassigned Cigars */}
      {unassignedCigars.length > 0 && humidors.length > 0 && (
        <div style={{ marginTop: '2rem' }}>
          <h3>Unassigned Cigars</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Click on a cigar to assign it to a humidor
          </p>
          <div className="flex gap-sm" style={{ flexWrap: 'wrap' }}>
            {unassignedCigars.map(cigar => (
              <motion.div
                key={cigar.id}
                whileHover={{ scale: 1.05 }}
                style={{
                  background: 'var(--surface-walnut)',
                  color: 'var(--text-light)',
                  padding: '0.5rem 1rem',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  border: '2px solid var(--border-wood)'
                }}
                onClick={() => {
                  const humidorId = prompt(`Assign to which humidor? (${humidors.map(h => h.id + ': ' + h.name).join(', ')})`)
                  const row = prompt('Row (0-indexed)?')
                  const col = prompt('Column (0-indexed)?')
                  if (humidorId && row !== null && col !== null) {
                    handleAssignCigar(cigar.id, parseInt(humidorId), parseInt(row), parseInt(col))
                  }
                }}
              >
                {cigar.brand} - {cigar.name} ({cigar.quantity})
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Add Humidor Modal */}
      <AnimatePresence>
        {showAddHumidor && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowAddHumidor(false)}
          >
            <motion.div
              className="modal"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h2>Add Humidor</h2>
                <button className="modal-close" onClick={() => setShowAddHumidor(false)}>
                  ×
                </button>
              </div>

              <form onSubmit={handleAddHumidor}>
                <div className="form-group">
                  <label>Name</label>
                  <input
                    type="text"
                    required
                    value={newHumidor.name}
                    onChange={(e) => setNewHumidor({ ...newHumidor, name: e.target.value })}
                    placeholder="e.g., Main Cabinet"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Type</label>
                    <select
                      value={newHumidor.type}
                      onChange={(e) => setNewHumidor({ ...newHumidor, type: e.target.value })}
                    >
                      <option value="cabinet">Cabinet</option>
                      <option value="desktop">Desktop</option>
                      <option value="travel">Travel</option>
                      <option value="tupperdor">Tupperdor</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Rows</label>
                    <input
                      type="number"
                      min="1"
                      max="20"
                      value={newHumidor.rows}
                      onChange={(e) => setNewHumidor({ ...newHumidor, rows: parseInt(e.target.value) || 1 })}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Columns</label>
                    <input
                      type="number"
                      min="1"
                      max="20"
                      value={newHumidor.cols}
                      onChange={(e) => setNewHumidor({ ...newHumidor, cols: parseInt(e.target.value) || 1 })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Description (optional)</label>
                  <textarea
                    rows="2"
                    value={newHumidor.description}
                    onChange={(e) => setNewHumidor({ ...newHumidor, description: e.target.value })}
                    placeholder="Notes about this humidor..."
                  />
                </div>

                <div className="flex gap-sm" style={{ marginTop: '1.5rem' }}>
                  <button type="submit" className="btn btn-primary">
                    Add Humidor
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowAddHumidor(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
