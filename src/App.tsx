import { Routes, Route } from 'react-router-dom'
import { LandingPage } from './pages/LandingPage'
import { CreatePage } from './pages/CreatePage'
import { GalleryPage } from './pages/GalleryPage'
import { FinishPage } from './pages/FinishPage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/create" element={<CreatePage />} />
      <Route path="/gallery" element={<GalleryPage />} />
      <Route path="/finish" element={<FinishPage />} />
    </Routes>
  )
}
