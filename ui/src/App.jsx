import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useCigarStore } from './store/cigarStore'
import CigarCard from './components/CigarCard'
import HumidorView from './components/HumidorView'
import AddCigarModal from './components/AddCigarModal'
import SmokeModal from './components/SmokeModal'
import './index.css'

const TABS = {
  INVENTORY: 'inventory',
  HUMIDOR: 'humidor',
  HISTORY: 'history'
}

function App() {
  const [activeTab, setActiveTab] = useState(TABS.INVENTORY)
  const [showAddModal, setShowAddModal] = useState(false)
  const [smokeTarget, setSmokeTarget] = useState(null)
  const { cigars, smokeLog, loading, error, fetchCigars, fetchHumidors, fetchSmokeLog, getStats, clearError } = useCigarStore()

  useEffect(() => {
    fetchCigars()
    fetchHumidors()
    fetchSmokeLog()
  }, [])

  const stats = getStats()

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          CIGARSPOT
        </motion.h1>
        <p className="header-subtitle">Premium Cigar Inventory Tracker</p>

        {/* Stats Bar */}
        <motion.div
          className="stats mt-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <div className="stat">
            <div className="stat-value">{stats.totalCigars}</div>
            <div className="stat-label">In Collection</div>
          </div>
          <div className="stat">
            <div className="stat-value">{stats.uniqueBrands}</div>
            <div className="stat-label">Brands</div>
          </div>
          <div className="stat">
            <div className="stat-value">{stats.totalSmoked}</div>
            <div className="stat-label">Smoked</div>
          </div>
          <div className="stat">
            <div className="stat-value">${stats.totalValue.toFixed(0)}</div>
            <div className="stat-label">Value</div>
          </div>
        </motion.div>
      </header>

      {/* Error Banner */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{
              background: '#8B0000',
              color: 'white',
              padding: '1rem',
              textAlign: 'center',
              cursor: 'pointer'
            }}
            onClick={clearError}
          >
            {error} (click to dismiss)
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tabs */}
      <div className="container">
        <div className="tabs">
          <button
            className={`tab ${activeTab === TABS.INVENTORY ? 'active' : ''}`}
            onClick={() => setActiveTab(TABS.INVENTORY)}
          >
            Inventory
          </button>
          <button
            className={`tab ${activeTab === TABS.HUMIDOR ? 'active' : ''}`}
            onClick={() => setActiveTab(TABS.HUMIDOR)}
          >
            Humidor View
          </button>
          <button
            className={`tab ${activeTab === TABS.HISTORY ? 'active' : ''}`}
            onClick={() => setActiveTab(TABS.HISTORY)}
          >
            Smoke Log
          </button>
          <div style={{ flex: 1 }} />
          <button
            className="btn btn-primary"
            onClick={() => setShowAddModal(true)}
          >
            + Add Cigar
          </button>
        </div>

        {/* Tab Content */}
        <main style={{
          background: 'var(--bg-parchment)',
          padding: 'var(--spacing-lg)',
          minHeight: '60vh',
          borderRadius: '0 0 8px 8px',
          border: '3px solid var(--border-wood)',
          borderTop: 'none'
        }}>
          <AnimatePresence mode="wait">
            {activeTab === TABS.INVENTORY && (
              <motion.div
                key="inventory"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
              >
                {loading && cigars.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">Loading...</div>
                  </div>
                ) : cigars.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">No Cigars</div>
                    <p>Your humidor is empty. Add your first cigar to get started.</p>
                    <button
                      className="btn btn-primary mt-md"
                      onClick={() => setShowAddModal(true)}
                    >
                      + Add Your First Cigar
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-3">
                    {cigars.map((cigar, index) => (
                      <motion.div
                        key={cigar.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <CigarCard
                          cigar={cigar}
                          onSmoke={() => setSmokeTarget(cigar)}
                        />
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === TABS.HUMIDOR && (
              <motion.div
                key="humidor"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
              >
                <HumidorView />
              </motion.div>
            )}

            {activeTab === TABS.HISTORY && (
              <motion.div
                key="history"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
              >
                {smokeLog.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">No History</div>
                    <p>You haven't smoked any cigars yet. Enjoy one from your collection!</p>
                  </div>
                ) : (
                  <div className="grid grid-2">
                    {smokeLog.map((log, index) => (
                      <motion.div
                        key={log.id}
                        className="card"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <div className="card-header">
                          <div className="card-title">{log.cigar_brand} - {log.cigar_name}</div>
                        </div>
                        <p style={{ fontSize: '0.875rem', opacity: 0.8 }}>
                          {new Date(log.smoked_at).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                        {log.rating && (
                          <p style={{ marginTop: '0.5rem' }}>
                            Rating: {'★'.repeat(log.rating)}{'☆'.repeat(5 - log.rating)}
                          </p>
                        )}
                        {log.notes && (
                          <p style={{ marginTop: '0.5rem', fontStyle: 'italic' }}>
                            "{log.notes}"
                          </p>
                        )}
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Footer */}
      <footer style={{
        textAlign: 'center',
        padding: 'var(--spacing-lg)',
        color: 'var(--text-muted)',
        fontSize: '0.875rem',
        marginTop: 'auto'
      }}>
        Cigarspot &copy; {new Date().getFullYear()} &mdash; Track your collection with style
      </footer>

      {/* Modals */}
      <AnimatePresence>
        {showAddModal && (
          <AddCigarModal onClose={() => setShowAddModal(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {smokeTarget && (
          <SmokeModal
            cigar={smokeTarget}
            onClose={() => setSmokeTarget(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

export default App
