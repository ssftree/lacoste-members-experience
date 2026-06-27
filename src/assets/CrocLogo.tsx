export function CrocLogo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 60" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
      {/* Simplified crocodile silhouette */}
      <path d="M10 30 C10 20 20 15 35 18 L70 18 C80 18 90 22 95 30 L105 28 C110 27 115 29 115 33 C115 37 110 38 105 36 L95 34 C90 42 80 45 70 45 L35 45 C20 45 10 40 10 30Z" />
      <ellipse cx="25" cy="30" rx="5" ry="4" fill="white" opacity="0.3" />
      {/* Eye */}
      <circle cx="28" cy="27" r="2" fill="white" />
      <circle cx="28" cy="27" r="1" fill="black" />
      {/* Teeth */}
      <path d="M60 45 L63 50 L66 45" fill="white" opacity="0.6" />
      <path d="M72 45 L75 50 L78 45" fill="white" opacity="0.6" />
    </svg>
  )
}
