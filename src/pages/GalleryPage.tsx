import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../store/useAppStore'
import { seedDesignsIfEmpty } from '../utils/storage'
import { Header } from '../components/Header'
import { DesignCard } from '../components/DesignCard'
import { DesignModal } from '../components/DesignModal'
import type { Design } from '../types'

type SortMode = 'recent' | 'popular'

export function GalleryPage() {
  const navigate = useNavigate()
  const { savedDesigns } = useAppStore()
  const [sort, setSort] = useState<SortMode>('popular')
  const [selected, setSelected] = useState<Design | null>(null)

  // Seed on first visit
  useEffect(() => {
    if (savedDesigns.length === 0) {
      const seeded = seedDesignsIfEmpty()
      useAppStore.setState({ savedDesigns: seeded })
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const sorted = [...savedDesigns].sort((a, b) =>
    sort === 'popular' ? b.likes - a.likes : b.createdAt - a.createdAt
  )

  return (
    <div className="min-h-screen bg-white font-figtree overflow-y-auto">
      <Header />

      {/* Sort row */}
      <div className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-5 pt-16 pb-3 bg-white/90 backdrop-blur-sm">
        <button
          className="font-figtree font-extrabold uppercase text-sm tracking-widest text-gray-800"
          onClick={() => {}}
        >
          All+
        </button>
        <div className="flex gap-5">
          {(['recent', 'popular'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSort(s)}
              className={`font-figtree font-semibold text-sm capitalize transition-colors ${
                sort === s ? 'text-gray-900' : 'text-gray-400'
              }`}
            >
              Most {s === 'recent' ? 'Recent' : 'Popular'}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-4 gap-0 pt-24">
        {sorted.map((design) => (
          <DesignCard
            key={design.id}
            design={design}
            onClick={() => setSelected(design)}
          />
        ))}
      </div>

      {/* CREATE YOURS+ CTA */}
      <button
        onClick={() => navigate('/create')}
        className="fixed bottom-6 right-6 bg-black text-white font-figtree font-extrabold uppercase text-sm px-6 py-3 rounded-none tracking-widest hover:bg-lacoste transition-colors shadow-lg"
      >
        Create Yours +
      </button>

      {selected && (
        <DesignModal design={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  )
}
