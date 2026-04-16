import sharp from 'sharp';
import { join } from 'path';
import { mkdir } from 'fs/promises';

const ICONS_DIR = join(process.cwd(), 'public', 'icons');

// Colors from the design
const DARK_BLUE = '#050D1F';
const ELECTRIC_BLUE = '#3B82F6';
const CYAN = '#22D3EE';
const ORANGE = '#F97316';

async function generateIcon(size) {
  // Create SVG with the design
  const svg = `
    <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="brainGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:${ELECTRIC_BLUE};stop-opacity:1" />
          <stop offset="100%" style="stop-color:${CYAN};stop-opacity:1" />
        </linearGradient>
        <linearGradient id="boltGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:${ORANGE};stop-opacity:1" />
          <stop offset="100%" style="stop-color:#FBBF24;stop-opacity:1" />
        </linearGradient>
      </defs>
      
      <!-- Background -->
      <rect width="${size}" height="${size}" fill="${DARK_BLUE}"/>
      
      <!-- Gear circle -->
      <circle cx="${size/2}" cy="${size/2}" r="${size*0.38}" fill="none" stroke="#64748B" stroke-width="${size*0.02}"/>
      
      <!-- Gear teeth -->
      ${Array.from({length: 12}, (_, i) => {
        const angle = (i * 30) * Math.PI / 180;
        const innerR = size * 0.36;
        const outerR = size * 0.42;
        const x1 = size/2 + Math.cos(angle) * innerR;
        const y1 = size/2 + Math.sin(angle) * innerR;
        const x2 = size/2 + Math.cos(angle) * outerR;
        const y2 = size/2 + Math.sin(angle) * outerR;
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#94A3B8" stroke-width="${size*0.03}" stroke-linecap="round"/>`;
      }).join('')}
      
      <!-- Brain shape (simplified) -->
      <ellipse cx="${size*0.42}" cy="${size*0.45}" rx="${size*0.18}" ry="${size*0.2}" fill="url(#brainGrad)" opacity="0.9"/>
      <ellipse cx="${size*0.58}" cy="${size*0.45}" rx="${size*0.18}" ry="${size*0.2}" fill="url(#brainGrad)" opacity="0.9"/>
      <ellipse cx="${size*0.5}" cy="${size*0.55}" rx="${size*0.12}" ry="${size*0.1}" fill="url(#brainGrad)" opacity="0.9"/>
      
      <!-- Neural network lines -->
      <line x1="${size*0.35}" y1="${size*0.4}" x2="${size*0.45}" y2="${size*0.5}" stroke="${CYAN}" stroke-width="${size*0.008}" opacity="0.8"/>
      <line x1="${size*0.55}" y1="${size*0.5}" x2="${size*0.65}" y2="${size*0.4}" stroke="${CYAN}" stroke-width="${size*0.008}" opacity="0.8"/>
      <line x1="${size*0.4}" y1="${size*0.35}" x2="${size*0.5}" y2="${size*0.45}" stroke="${CYAN}" stroke-width="${size*0.008}" opacity="0.8"/>
      <line x1="${size*0.5}" y1="${size*0.45}" x2="${size*0.6}" y2="${size*0.35}" stroke="${CYAN}" stroke-width="${size*0.008}" opacity="0.8"/>
      
      <!-- Neural nodes -->
      <circle cx="${size*0.35}" cy="${size*0.4}" r="${size*0.02}" fill="${CYAN}"/>
      <circle cx="${size*0.65}" cy="${size*0.4}" r="${size*0.02}" fill="${CYAN}"/>
      <circle cx="${size*0.5}" cy="${size*0.45}" r="${size*0.025}" fill="${CYAN}"/>
      <circle cx="${size*0.4}" cy="${size*0.55}" r="${size*0.015}" fill="${CYAN}"/>
      <circle cx="${size*0.6}" cy="${size*0.55}" r="${size*0.015}" fill="${CYAN}"/>
      
      <!-- Lightning bolt -->
      <polygon points="${size*0.52},${size*0.25} ${size*0.42},${size*0.5} ${size*0.48},${size*0.5} ${size*0.38},${size*0.75} ${size*0.58},${size*0.45} ${size*0.52},${size*0.45}" fill="url(#boltGrad)"/>
      
      <!-- Glow effect on bolt -->
      <polygon points="${size*0.52},${size*0.25} ${size*0.42},${size*0.5} ${size*0.48},${size*0.5} ${size*0.38},${size*0.75} ${size*0.58},${size*0.45} ${size*0.52},${size*0.45}" fill="none" stroke="${ORANGE}" stroke-width="${size*0.01}" opacity="0.5" filter="blur(2px)"/>
    </svg>
  `;

  const buffer = Buffer.from(svg);
  
  await sharp(buffer)
    .resize(size, size)
    .png()
    .toFile(join(ICONS_DIR, `icon-${size}.png`));
  
  console.log(`Generated icon-${size}.png`);
}

async function main() {
  try {
    await mkdir(ICONS_DIR, { recursive: true });
    await generateIcon(192);
    await generateIcon(512);
    console.log('PWA icons generated successfully!');
  } catch (error) {
    console.error('Error generating icons:', error);
    process.exit(1);
  }
}

main();
