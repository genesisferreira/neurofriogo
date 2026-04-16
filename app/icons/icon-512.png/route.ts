import { NextResponse } from 'next/server'

export const runtime = 'edge'

export async function GET() {
  const size = 512
  
  // Create SVG icon
  const svg = `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="brainGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#3b82f6;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#06b6d4;stop-opacity:1" />
        </linearGradient>
        <linearGradient id="boltGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#f97316;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#eab308;stop-opacity:1" />
        </linearGradient>
      </defs>
      
      <!-- Background -->
      <rect width="${size}" height="${size}" fill="#050D1F"/>
      
      <!-- Gear outline -->
      <circle cx="${size/2}" cy="${size/2}" r="${size*0.38}" fill="none" stroke="#64748b" stroke-width="12"/>
      <circle cx="${size/2}" cy="${size/2}" r="${size*0.32}" fill="none" stroke="#64748b" stroke-width="6"/>
      
      <!-- Gear teeth -->
      ${Array.from({length: 12}, (_, i) => {
        const angle = (i * 30) * Math.PI / 180
        const x1 = size/2 + Math.cos(angle) * size * 0.36
        const y1 = size/2 + Math.sin(angle) * size * 0.36
        const x2 = size/2 + Math.cos(angle) * size * 0.44
        const y2 = size/2 + Math.sin(angle) * size * 0.44
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#94a3b8" stroke-width="16" stroke-linecap="round"/>`
      }).join('')}
      
      <!-- Brain shape (simplified) -->
      <ellipse cx="${size*0.42}" cy="${size*0.45}" rx="${size*0.18}" ry="${size*0.2}" fill="url(#brainGrad)" opacity="0.9"/>
      <ellipse cx="${size*0.58}" cy="${size*0.45}" rx="${size*0.18}" ry="${size*0.2}" fill="url(#brainGrad)" opacity="0.9"/>
      <ellipse cx="${size*0.5}" cy="${size*0.58}" rx="${size*0.12}" ry="${size*0.1}" fill="url(#brainGrad)" opacity="0.9"/>
      
      <!-- Neural connections -->
      <circle cx="${size*0.38}" cy="${size*0.4}" r="6" fill="#fff" opacity="0.8"/>
      <circle cx="${size*0.48}" cy="${size*0.35}" r="4" fill="#fff" opacity="0.6"/>
      <circle cx="${size*0.62}" cy="${size*0.42}" r="6" fill="#fff" opacity="0.8"/>
      <circle cx="${size*0.55}" cy="${size*0.52}" r="4" fill="#fff" opacity="0.6"/>
      <circle cx="${size*0.45}" cy="${size*0.55}" r="5" fill="#fff" opacity="0.7"/>
      <line x1="${size*0.38}" y1="${size*0.4}" x2="${size*0.48}" y2="${size*0.35}" stroke="#fff" stroke-width="2" opacity="0.4"/>
      <line x1="${size*0.48}" y1="${size*0.35}" x2="${size*0.62}" y2="${size*0.42}" stroke="#fff" stroke-width="2" opacity="0.4"/>
      <line x1="${size*0.62}" y1="${size*0.42}" x2="${size*0.55}" y2="${size*0.52}" stroke="#fff" stroke-width="2" opacity="0.4"/>
      
      <!-- Lightning bolt -->
      <polygon points="${size*0.52},${size*0.22} ${size*0.38},${size*0.5} ${size*0.48},${size*0.5} ${size*0.36},${size*0.78} ${size*0.62},${size*0.45} ${size*0.52},${size*0.45}" fill="url(#boltGrad)"/>
      <polygon points="${size*0.52},${size*0.22} ${size*0.38},${size*0.5} ${size*0.48},${size*0.5} ${size*0.36},${size*0.78} ${size*0.62},${size*0.45} ${size*0.52},${size*0.45}" fill="url(#boltGrad)" filter="url(#glow)"/>
    </svg>
  `

  const headers = new Headers()
  headers.set('Content-Type', 'image/svg+xml')
  headers.set('Cache-Control', 'public, max-age=31536000, immutable')
  
  return new NextResponse(svg, { headers })
}
