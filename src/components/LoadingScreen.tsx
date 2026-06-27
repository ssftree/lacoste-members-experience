import { useEffect, useState } from 'react'
import { CrocLogo } from '../assets/CrocLogo'

interface LoadingScreenProps {
  onDone: () => void
}

export function LoadingScreen({ onDone }: LoadingScreenProps) {
  const [dotIndex, setDotIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => setDotIndex((i) => (i + 1) % 8), 200)
    const timer = setTimeout(() => {
      clearInterval(interval)
      onDone()
    }, 2200)
    return () => { clearInterval(interval); clearTimeout(timer) }
  }, [onDone])

  return (
    <div className="fixed inset-0 bg-lacoste-dark flex flex-col items-center justify-between pb-8 z-50">
      <div />
      {/* Halftone dot grid around logo */}
      <div className="relative flex items-center justify-center">
        <div className="absolute grid grid-cols-7 gap-3 opacity-20">
          {Array.from({ length: 49 }).map((_, i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full bg-white transition-opacity duration-200"
              style={{ opacity: i % 8 === dotIndex ? 0.9 : 0.15 }}
            />
          ))}
        </div>
        <CrocLogo className="w-16 h-auto text-white relative z-10" />
      </div>
      {/* Progress bar */}
      <div className="w-16 h-0.5 bg-white/30 rounded-full overflow-hidden">
        <div className="h-full bg-white rounded-full animate-[progress_2.2s_linear_forwards]" />
      </div>
    </div>
  )
}
