interface ShirtSVGProps {
  color?: string
  className?: string
  id?: string
}

export function ShirtSVG({ color = '#FFFFFF', className, id }: ShirtSVGProps) {
  const stroke = color === '#FFFFFF' ? '#DDDDDD' : 'rgba(0,0,0,0.15)'
  return (
    <svg id={id} className={className} viewBox="0 0 400 460" xmlns="http://www.w3.org/2000/svg">
      {/* Left sleeve */}
      <path
        d="M 110 170 L 20 210 L 15 250 L 90 265 L 105 225"
        fill={color} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round"
      />
      {/* Right sleeve */}
      <path
        d="M 290 170 L 380 210 L 385 250 L 310 265 L 295 225"
        fill={color} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round"
      />
      {/* Body */}
      <path
        d="M 105 225 L 90 265 L 80 440 L 320 440 L 310 265 L 295 225
           L 280 140 C 265 158 240 168 200 168 C 160 168 135 158 120 140 Z"
        fill={color} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round"
      />
      {/* Collar band */}
      <path
        d="M 120 140 C 135 158 160 168 200 168 C 240 168 265 158 280 140
           L 272 90 C 258 108 234 118 200 118 C 166 118 142 108 128 90 Z"
        fill={color === '#FFFFFF' ? '#F2F2F2' : color}
        stroke={stroke} strokeWidth="1.5"
      />
      {/* Collar notch */}
      <path
        d="M 128 90 L 166 145 L 200 152 L 234 145 L 272 90"
        fill="none" stroke={stroke} strokeWidth="1.5"
      />
      {/* Button placket */}
      <line x1="200" y1="152" x2="200" y2="280" stroke={stroke} strokeWidth="2" />
      <circle cx="200" cy="175" r="4" fill={stroke} opacity="0.6" />
      <circle cx="200" cy="198" r="4" fill={stroke} opacity="0.6" />
      {/* Crocodile badge placeholder */}
      <rect x="248" y="220" width="36" height="24" rx="4" fill="#16A629" opacity="0.85" />
    </svg>
  )
}

/** Returns a data URL of the shirt SVG at given dimensions — used for compositing */
export function shirtToDataURL(color = '#FFFFFF', width = 400, height = 460): string {
  const svg = `<svg viewBox="0 0 400 460" xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <path d="M 110 170 L 20 210 L 15 250 L 90 265 L 105 225" fill="${color}" stroke="#DDD" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M 290 170 L 380 210 L 385 250 L 310 265 L 295 225" fill="${color}" stroke="#DDD" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M 105 225 L 90 265 L 80 440 L 320 440 L 310 265 L 295 225 L 280 140 C 265 158 240 168 200 168 C 160 168 135 158 120 140 Z" fill="${color}" stroke="#DDD" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M 120 140 C 135 158 160 168 200 168 C 240 168 265 158 280 140 L 272 90 C 258 108 234 118 200 118 C 166 118 142 108 128 90 Z" fill="${color === '#FFFFFF' ? '#F2F2F2' : color}" stroke="#DDD" stroke-width="1.5"/>
    <path d="M 128 90 L 166 145 L 200 152 L 234 145 L 272 90" fill="none" stroke="#DDD" stroke-width="1.5"/>
    <line x1="200" y1="152" x2="200" y2="280" stroke="#DDD" stroke-width="2"/>
    <rect x="248" y="220" width="36" height="24" rx="4" fill="#16A629" opacity="0.85"/>
  </svg>`
  return `data:image/svg+xml;base64,${btoa(svg)}`
}
