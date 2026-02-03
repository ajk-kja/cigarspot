import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useCigarStore } from '../store/cigarStore'

// Smoke particle component
function SmokeParticle({ delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 0, x: 0, scale: 0.5 }}
      animate={{
        opacity: [0, 0.6, 0],
        y: [-10, -80],
        x: [0, Math.random() * 40 - 20],
        scale: [0.5, 1.5]
      }}
      transition={{
        duration: 2,
        delay,
        repeat: Infinity,
        ease: 'easeOut'
      }}
      style={{
        position: 'absolute',
        width: '20px',
        height: '20px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(180,180,180,0.8) 0%, transparent 70%)',
        filter: 'blur(3px)'
      }}
    />
  )
}

export default function SmokeModal({ cigar, onClose }) {
  const { smokeCigar } = useCigarStore()
  const [rating, setRating] = useState(0)
  const [notes, setNotes] = useState('')
  const [isSmoking, setIsSmoking] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [burnProgress, setBurnProgress] = useState(0)

  useEffect(() => {
    if (isSmoking) {
      const interval = setInterval(() => {
        setBurnProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval)
            setShowForm(true)
            return 100
          }
          return prev + 2
        })
      }, 50)
      return () => clearInterval(interval)
    }
  }, [isSmoking])

  const handleStartSmoke = () => {
    setIsSmoking(true)
  }

  const handleConfirmSmoke = async () => {
    try {
      await smokeCigar(cigar.id, rating || null, notes || null)
      onClose()
    } catch (error) {
      console.error('Failed to log smoke:', error)
    }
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
        style={{ textAlign: 'center', maxWidth: '400px' }}
      >
        <div className="modal-header">
          <h2 style={{ flex: 1 }}>Smoke a Cigar</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        {/* Cigar Info */}
        <div style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ color: 'var(--accent-saddle)' }}>{cigar.brand}</h3>
          <p>{cigar.name}</p>
          {cigar.vitola && <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{cigar.vitola}</p>}
        </div>

        {!isSmoking ? (
          <>
            {/* Static cigar preview */}
            <div style={{
              width: '100%',
              height: '40px',
              background: 'linear-gradient(to bottom, #C08552, #8B4513, #5D3A1A)',
              borderRadius: '4px',
              marginBottom: '1.5rem',
              position: 'relative'
            }}>
              <div style={{
                position: 'absolute',
                right: '20%',
                top: 0,
                bottom: 0,
                width: '10%',
                background: '#8B0000',
                border: '1px solid #DAA520'
              }} />
            </div>

            <button
              className="btn btn-smoke"
              onClick={handleStartSmoke}
              style={{ fontSize: '1.1rem', padding: '1rem 2rem' }}
            >
              Light It Up
            </button>
          </>
        ) : !showForm ? (
          <>
            {/* Animated smoking cigar */}
            <div style={{
              position: 'relative',
              width: '100%',
              height: '100px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem'
            }}>
              {/* Smoke particles */}
              <div style={{ position: 'absolute', right: '5%', top: '10px' }}>
                {[0, 0.3, 0.6, 0.9, 1.2].map((delay, i) => (
                  <SmokeParticle key={i} delay={delay} />
                ))}
              </div>

              {/* Cigar with burn effect */}
              <div style={{
                width: '80%',
                height: '40px',
                position: 'relative',
                borderRadius: '4px',
                overflow: 'hidden'
              }}>
                {/* Unburned portion */}
                <div style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${100 - burnProgress}%`,
                  background: 'linear-gradient(to bottom, #C08552, #8B4513, #5D3A1A)',
                  transition: 'width 0.1s linear'
                }} />

                {/* Ember/burn line */}
                <motion.div
                  animate={{
                    boxShadow: [
                      '0 0 10px #FF4500',
                      '0 0 20px #FF4500',
                      '0 0 10px #FF4500'
                    ]
                  }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                  style={{
                    position: 'absolute',
                    left: `${100 - burnProgress}%`,
                    top: 0,
                    bottom: 0,
                    width: '4px',
                    background: 'linear-gradient(to bottom, #FF6600, #FF4500, #FF6600)'
                  }}
                />

                {/* Ash portion */}
                <div style={{
                  position: 'absolute',
                  right: 0,
                  top: 0,
                  bottom: 0,
                  width: `${burnProgress}%`,
                  background: 'linear-gradient(to bottom, #A0A0A0, #808080, #606060)',
                  transition: 'width 0.1s linear'
                }} />

                {/* Band (moves with cigar) */}
                {burnProgress < 70 && (
                  <div style={{
                    position: 'absolute',
                    left: `${Math.max(0, 20 - burnProgress * 0.3)}%`,
                    top: 0,
                    bottom: 0,
                    width: '10%',
                    background: '#8B0000',
                    border: '1px solid #DAA520'
                  }} />
                )}
              </div>
            </div>

            <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
              Enjoying the smoke...
            </p>
          </>
        ) : (
          <>
            {/* Rating and notes form */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <p style={{ marginBottom: '1rem', color: 'var(--text-muted)' }}>
                How was it?
              </p>

              {/* Star rating */}
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>Rating</label>
                <div style={{ fontSize: '2rem' }}>
                  {[1, 2, 3, 4, 5].map(star => (
                    <motion.span
                      key={star}
                      whileHover={{ scale: 1.2 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setRating(star)}
                      style={{
                        cursor: 'pointer',
                        color: star <= rating ? '#DAA520' : '#ccc',
                        marginRight: '0.25rem'
                      }}
                    >
                      {star <= rating ? '★' : '☆'}
                    </motion.span>
                  ))}
                </div>
              </div>

              <div className="form-group" style={{ textAlign: 'left' }}>
                <label>Tasting Notes</label>
                <textarea
                  rows="3"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Describe the flavors, burn quality, etc..."
                />
              </div>

              <div className="flex gap-sm" style={{ justifyContent: 'center', marginTop: '1.5rem' }}>
                <button className="btn btn-primary" onClick={handleConfirmSmoke}>
                  Log This Smoke
                </button>
                <button className="btn btn-secondary" onClick={onClose}>
                  Skip
                </button>
              </div>
            </motion.div>
          </>
        )}
      </motion.div>
    </motion.div>
  )
}
