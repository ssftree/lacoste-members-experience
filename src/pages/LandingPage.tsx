import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Header } from '../components/Header'
import { LoadingScreen } from '../components/LoadingScreen'
import { ShirtSVG } from '../assets/ShirtSVG'

export function LandingPage() {
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const handleDone = useCallback(() => setLoading(false), [])

  return (
    <>
      {loading && <LoadingScreen onDone={handleDone} />}
      <div
        className={`h-screen w-screen relative overflow-hidden transition-opacity duration-700 ${loading ? 'opacity-0' : 'opacity-100'}`}
        style={{
          background: 'radial-gradient(ellipse at 70% 50%, #B8704A 0%, #C27B5A 40%, #8B4B30 100%)',
        }}
      >
        {/* Dot grid texture */}
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        <Header />

        {/* Hero text */}
        <div className="absolute left-8 top-1/2 -translate-y-1/2 z-10">
          <h1 className="font-figtree font-extrabold text-white uppercase leading-none tracking-tight"
              style={{ fontSize: 'clamp(2.5rem, 7vw, 5rem)' }}>
            <div>Lacoste Members</div>
            <div className="flex items-center gap-4">
              <span>Experience</span>
              <div className="h-0.5 bg-white/60 flex-1 min-w-[80px] max-w-[200px]" />
            </div>
          </h1>

          <div className="flex items-center gap-4 mt-6">
            <button
              onClick={() => navigate('/create')}
              className="font-figtree font-extrabold text-white uppercase tracking-widest text-xl hover:opacity-70 transition-opacity"
            >
              Create
            </button>
            <span className="text-white/60 text-xl font-light">/</span>
            <button
              onClick={() => navigate('/gallery')}
              className="font-figtree font-extrabold text-white uppercase tracking-widest text-xl hover:opacity-70 transition-opacity"
            >
              Gallery
            </button>
          </div>
        </div>

        {/* Floating shirt */}
        <div className="absolute right-[-2%] top-1/2 -translate-y-1/2 w-[55vw] max-w-[660px] animate-float pointer-events-none">
          <ShirtSVG color="#1A0A00" className="w-full h-auto drop-shadow-2xl" />
        </div>
      </div>
    </>
  )
}
