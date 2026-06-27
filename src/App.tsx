import { Routes, Route } from 'react-router-dom'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<div className="text-white bg-lacoste-dark h-screen flex items-center justify-center text-4xl font-figtree font-extrabold">Lacoste Clone</div>} />
    </Routes>
  )
}
