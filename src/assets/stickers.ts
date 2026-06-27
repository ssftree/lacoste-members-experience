export interface Sticker {
  id: string
  label: string
  svgDataURL: string
}

function makeSVG(content: string, vb = '0 0 100 100'): string {
  const svg = `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${content}</svg>`
  return `data:image/svg+xml;base64,${btoa(svg)}`
}

export const STICKERS: Sticker[] = [
  {
    id: 'star',
    label: 'Star',
    svgDataURL: makeSVG('<polygon points="50,5 61,35 95,35 68,57 79,91 50,70 21,91 32,57 5,35 39,35" fill="#16A629"/>'),
  },
  {
    id: 'circle-lacoste',
    label: 'Circle',
    svgDataURL: makeSVG('<circle cx="50" cy="50" r="45" fill="none" stroke="#16A629" stroke-width="8"/><text x="50" y="55" text-anchor="middle" font-size="14" font-family="sans-serif" fill="#16A629" font-weight="bold">LACOSTE</text>'),
  },
  {
    id: 'lightning',
    label: 'Lightning',
    svgDataURL: makeSVG('<polygon points="60,5 30,55 55,55 40,95 70,45 45,45" fill="#FFD700"/>'),
  },
  {
    id: 'heart',
    label: 'Heart',
    svgDataURL: makeSVG('<path d="M50,85 C50,85 10,55 10,30 C10,15 22,5 35,10 C42,13 50,20 50,20 C50,20 58,13 65,10 C78,5 90,15 90,30 C90,55 50,85 50,85Z" fill="#E0374B"/>'),
  },
  {
    id: 'tennis-ball',
    label: 'Tennis Ball',
    svgDataURL: makeSVG('<circle cx="50" cy="50" r="45" fill="#C8E619"/><path d="M15,30 Q50,50 15,70" fill="none" stroke="white" stroke-width="5"/><path d="M85,30 Q50,50 85,70" fill="none" stroke="white" stroke-width="5"/>'),
  },
  {
    id: 'crown',
    label: 'Crown',
    svgDataURL: makeSVG('<path d="M10,80 L20,30 L40,60 L50,10 L60,60 L80,30 L90,80 Z" fill="#FFD700" stroke="#E0A800" stroke-width="2"/>'),
  },
  {
    id: 'diamond',
    label: 'Diamond',
    svgDataURL: makeSVG('<polygon points="50,5 95,50 50,95 5,50" fill="#4FC3F7"/>'),
  },
  {
    id: 'flower',
    label: 'Flower',
    svgDataURL: makeSVG('<circle cx="50" cy="50" r="12" fill="#FFD700"/><ellipse cx="50" cy="20" rx="10" ry="18" fill="#FF69B4"/><ellipse cx="50" cy="80" rx="10" ry="18" fill="#FF69B4"/><ellipse cx="20" cy="50" rx="18" ry="10" fill="#FF69B4"/><ellipse cx="80" cy="50" rx="18" ry="10" fill="#FF69B4"/><ellipse cx="29" cy="29" rx="10" ry="18" fill="#FF9FF3" transform="rotate(45 29 29)"/><ellipse cx="71" cy="29" rx="10" ry="18" fill="#FF9FF3" transform="rotate(-45 71 29)"/><ellipse cx="29" cy="71" rx="10" ry="18" fill="#FF9FF3" transform="rotate(-45 29 71)"/><ellipse cx="71" cy="71" rx="10" ry="18" fill="#FF9FF3" transform="rotate(45 71 71)"/>'),
  },
]
