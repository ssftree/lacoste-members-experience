import { useAppStore } from '../store/useAppStore'
import { FITS } from '../types'
import { ShirtSVG } from '../assets/ShirtSVG'

interface FitSelectorProps {
  onStart: () => void
}

export function FitSelector({ onStart }: FitSelectorProps) {
  const { selectedFit, selectedGender, setFit, setGender } = useAppStore()

  return (
    <div
      className="h-screen flex flex-col"
      style={{ background: 'radial-gradient(ellipse at center, #E8E8E8 0%, #C8C8C8 100%)' }}
    >
      {/* Shirt preview */}
      <div className="flex-1 flex items-center justify-center">
        <ShirtSVG
          color="#FFFFFF"
          className="h-[55vh] w-auto drop-shadow-xl animate-float"
        />
      </div>

      {/* Fit selector strip */}
      <div className="bg-white pb-0">
        <div className="flex justify-center gap-3 pt-4 px-4 overflow-x-auto">
          {FITS.map((fit) => (
            <button
              key={fit.id}
              onClick={() => setFit(fit.id)}
              className="flex flex-col items-center gap-2 min-w-[72px] pb-3"
            >
              <div
                className={`w-[72px] h-[72px] rounded border flex items-center justify-center transition-all ${
                  selectedFit === fit.id ? 'border-lacoste' : 'border-gray-200'
                }`}
              >
                <ShirtSVG color="#FFFFFF" className="w-12 h-12" />
              </div>
              <span
                className={`text-[11px] font-figtree font-semibold whitespace-nowrap transition-colors ${
                  selectedFit === fit.id ? 'text-lacoste' : 'text-gray-500'
                }`}
              >
                {fit.label}
              </span>
              {selectedFit === fit.id && (
                <div className="h-0.5 w-full bg-lacoste rounded-full -mt-1" />
              )}
            </button>
          ))}
        </div>

        {/* Gender toggle */}
        <div className="flex justify-center gap-8 pt-2 pb-3 border-t border-gray-100">
          {(['men', 'women'] as const).map((g) => (
            <button
              key={g}
              onClick={() => setGender(g)}
              className={`font-figtree font-bold text-sm uppercase tracking-widest transition-colors pb-1 border-b-2 ${
                selectedGender === g
                  ? 'text-lacoste border-lacoste'
                  : 'text-gray-400 border-transparent'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* CTA */}
      <button
        onClick={onStart}
        className="w-full py-5 bg-lacoste text-white font-figtree font-extrabold text-lg uppercase tracking-widest hover:bg-green-700 transition-colors"
      >
        Let's Start
      </button>
    </div>
  )
}
