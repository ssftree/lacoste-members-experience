import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../store/useAppStore'
import { CrocLogo } from '../assets/CrocLogo'

export function FinishPage() {
  const navigate = useNavigate()
  const { savedDesigns } = useAppStore()
  const latest = savedDesigns[0]

  const handleShare = async () => {
    const url = window.location.origin
    if (navigator.share) {
      await navigator.share({ title: 'My Lacoste Design', url })
    } else {
      await navigator.clipboard.writeText(url)
      alert('Link copied to clipboard!')
    }
  }

  return (
    <div className="h-screen flex flex-col items-center justify-center bg-lacoste-dark text-white font-figtree px-8 gap-8">
      <CrocLogo className="h-12 text-white" />

      <div className="text-center">
        <h1 className="font-extrabold uppercase text-3xl tracking-tight mb-2">Your Design</h1>
        <p className="text-white/60 text-sm uppercase tracking-widest">Is Ready</p>
      </div>

      {latest && (
        <div
          className="w-64 h-64 rounded-2xl flex items-center justify-center overflow-hidden shadow-2xl"
          style={{ backgroundColor: latest.bgColor }}
        >
          <img src={latest.dataURL} alt="Your design" className="w-full h-full object-contain p-6" />
        </div>
      )}

      <div className="flex flex-col gap-3 w-full max-w-xs">
        <button
          onClick={handleShare}
          className="w-full py-4 bg-white text-black font-extrabold uppercase text-sm tracking-widest hover:bg-gray-100 transition-colors"
        >
          Share
        </button>
        <button
          onClick={() => navigate('/gallery')}
          className="w-full py-4 bg-lacoste text-white font-extrabold uppercase text-sm tracking-widest hover:bg-green-700 transition-colors"
        >
          Go to Gallery
        </button>
        <button
          onClick={() => navigate('/create')}
          className="w-full py-4 border border-white/30 text-white font-extrabold uppercase text-sm tracking-widest hover:bg-white/10 transition-colors"
        >
          Create Another
        </button>
      </div>
    </div>
  )
}
