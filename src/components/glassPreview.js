/* Layered 2D SVG Drink Compositor
 * Dynamically renders glassware silhouettes, blended or density-layered liquids,
 * ice styles, carbonation bubbles, and garnishes in real time.
 *
 * Future Three.js Integration Contract:
 *   Keep the input spec `{ items, glassId, iceId, servingId, garnishes }` identical
 *   so a WebGL/Three.js renderer can replace `renderDrinkPreview()` cleanly.
 */

import { getIngredient, getGlass } from '../data/ingredients.js';
import { toMl } from '../engine/abv.js';

function hexToRgb(hex) {
  const clean = (hex || '#38BDF8').replace('#', '');
  const num = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function rgbToHex({ r, g, b }) {
  const toH = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${toH(r)}${toH(g)}${toH(b)}`;
}

function blendLiquidColors(items) {
  if (!items || items.length === 0) return { color: '#38BDF8', opacity: 0.25 };
  let r = 0, g = 0, b = 0, wTotal = 0, opTotal = 0;

  items.forEach((entry) => {
    const ing = getIngredient(entry.ingredientId);
    if (!ing) return;
    const ml = toMl(entry.qty, entry.unit);
    if (ml <= 0) return;
    // More opaque liquids visually dominate clear spirits/water
    const weight = ml * Math.max(0.22, ing.opacity || 0.5);
    const rgb = hexToRgb(ing.color);
    r += rgb.r * weight;
    g += rgb.g * weight;
    b += rgb.b * weight;
    opTotal += (ing.opacity || 0.5) * ml;
    wTotal += weight;
  });

  if (wTotal === 0) return { color: '#E8EFEF', opacity: 0.3 };
  const mlSum = items.reduce((s, e) => s + toMl(e.qty, e.unit), 0) || 1;
  return {
    color: rgbToHex({ r: r / wTotal, g: g / wTotal, b: b / wTotal }),
    opacity: Math.max(0.38, Math.min(0.95, opTotal / mlSum + 0.14)),
  };
}

const GLASS_GEOM = {
  whisky: {
    clip: 'M62 118 L178 118 L170 250 L70 250 Z',
    outline: 'M60 116 L180 116 L172 252 L68 252 Z',
    base: '<path d="M68 242 L172 242 L172 252 L68 252 Z" fill="rgba(255,255,255,0.12)"/>',
    topY: 118, bottomY: 242, cx: 120, rimY: 116, rimW: 60, stem: '',
  },
  highball: {
    clip: 'M78 60 L162 60 L156 250 L84 250 Z',
    outline: 'M76 58 L164 58 L158 252 L82 252 Z',
    base: '<path d="M82 242 L158 242 L158 252 L82 252 Z" fill="rgba(255,255,255,0.12)"/>',
    topY: 60, bottomY: 242, cx: 120, rimY: 58, rimW: 44, stem: '',
  },
  collins: {
    clip: 'M82 42 L158 42 L152 252 L88 252 Z',
    outline: 'M80 40 L160 40 L154 254 L86 254 Z',
    base: '<path d="M86 245 L154 245 L154 254 L86 254 Z" fill="rgba(255,255,255,0.12)"/>',
    topY: 42, bottomY: 245, cx: 120, rimY: 40, rimW: 40, stem: '',
  },
  martini: {
    clip: 'M46 72 L194 72 L120 156 Z',
    outline: 'M44 70 L196 70 L120 158 Z',
    base: '',
    topY: 74, bottomY: 152, cx: 120, rimY: 70, rimW: 76,
    stem: '<line x1="120" y1="158" x2="120" y2="246" stroke="rgba(245,241,232,0.5)" stroke-width="3"/><ellipse cx="120" cy="248" rx="40" ry="6" fill="rgba(245,241,232,0.16)" stroke="rgba(245,241,232,0.45)" stroke-width="1.5"/>',
  },
  coupe: {
    clip: 'M54 88 C54 148, 186 148, 186 88 Z',
    outline: 'M52 86 C52 150, 188 150, 188 86 Z',
    base: '',
    topY: 88, bottomY: 140, cx: 120, rimY: 86, rimW: 68,
    stem: '<line x1="120" y1="138" x2="120" y2="246" stroke="rgba(245,241,232,0.5)" stroke-width="3"/><ellipse cx="120" cy="248" rx="38" ry="6" fill="rgba(245,241,232,0.16)" stroke="rgba(245,241,232,0.45)" stroke-width="1.5"/>',
  },
  wine: {
    clip: 'M72 64 C66 130, 82 174, 120 176 C158 174, 174 130, 168 64 Z',
    outline: 'M70 62 C64 130, 80 176, 120 178 C160 176, 176 130, 170 62 Z',
    base: '',
    topY: 66, bottomY: 174, cx: 120, rimY: 62, rimW: 50,
    stem: '<line x1="120" y1="178" x2="120" y2="246" stroke="rgba(245,241,232,0.5)" stroke-width="3"/><ellipse cx="120" cy="248" rx="36" ry="6" fill="rgba(245,241,232,0.16)" stroke="rgba(245,241,232,0.45)" stroke-width="1.5"/>',
  },
  flute: {
    clip: 'M98 42 L142 42 C142 128, 134 166, 120 174 C106 166, 98 128, 98 42 Z',
    outline: 'M96 40 L144 40 C144 128, 136 168, 120 176 C104 168, 96 128, 96 40 Z',
    base: '',
    topY: 44, bottomY: 170, cx: 120, rimY: 40, rimW: 24,
    stem: '<line x1="120" y1="176" x2="120" y2="246" stroke="rgba(245,241,232,0.5)" stroke-width="2.6"/><ellipse cx="120" cy="248" rx="32" ry="5.5" fill="rgba(245,241,232,0.16)" stroke="rgba(245,241,232,0.45)" stroke-width="1.5"/>',
  },
  shot: {
    clip: 'M90 156 L150 156 L142 248 L98 248 Z',
    outline: 'M88 154 L152 154 L144 250 L96 250 Z',
    base: '<path d="M96 238 L144 238 L144 250 L96 250 Z" fill="rgba(255,255,255,0.14)"/>',
    topY: 156, bottomY: 238, cx: 120, rimY: 154, rimW: 32, stem: '',
  },
};

function renderIce(iceId, geom, liquidTop) {
  if (!iceId || iceId === 'none') return '';
  const cy = Math.max(liquidTop + 14, (liquidTop + geom.bottomY) / 2);
  if (iceId === 'large-cube') {
    return `<g opacity="0.72">
      <rect x="94" y="${Math.min(geom.bottomY - 56, cy - 22)}" width="52" height="48" rx="8" transform="rotate(-6 120 ${cy})" fill="rgba(232,244,248,0.22)" stroke="rgba(255,255,255,0.48)" stroke-width="1.3"/>
      <path d="M100 ${Math.min(geom.bottomY - 46, cy - 12)} L126 ${Math.min(geom.bottomY - 48, cy - 14)}" stroke="rgba(255,255,255,0.5)" stroke-width="1.5" stroke-linecap="round"/>
    </g>`;
  }
  if (iceId === 'sphere') {
    const sy = Math.min(geom.bottomY - 30, cy + 4);
    return `<g opacity="0.78">
      <circle cx="120" cy="${sy}" r="25" fill="rgba(230,242,248,0.2)" stroke="rgba(255,255,255,0.48)" stroke-width="1.3"/>
      <path d="M108 ${sy - 10} A14 14 0 0 1 124 ${sy - 14}" fill="none" stroke="rgba(255,255,255,0.6)" stroke-width="2" stroke-linecap="round"/>
    </g>`;
  }
  if (iceId === 'crushed') {
    let shards = '';
    for (let i = 0; i < 14; i++) {
      const x = 84 + ((i * 29) % 70);
      const y = liquidTop + 6 + ((i * 19) % Math.max(24, geom.bottomY - liquidTop - 16));
      shards += `<rect x="${x}" y="${y}" width="11" height="10" rx="2" transform="rotate(${(i * 37) % 60} ${x + 5} ${y + 5})" fill="rgba(235,246,250,0.28)" stroke="rgba(255,255,255,0.4)" stroke-width="0.7"/>`;
    }
    return shards;
  }
  if (iceId === 'flavored') {
    return `<g opacity="0.76">
      <rect x="92" y="${liquidTop + 14}" width="28" height="28" rx="5" transform="rotate(-10 106 ${liquidTop + 28})" fill="rgba(232,244,248,0.22)" stroke="rgba(56,189,248,0.55)" stroke-width="1.2"/>
      <circle cx="106" cy="${liquidTop + 28}" r="4" fill="#6FB079" opacity="0.8"/>
      <rect x="118" y="${liquidTop + 34}" width="28" height="28" rx="5" transform="rotate(14 132 ${liquidTop + 48})" fill="rgba(232,244,248,0.22)" stroke="rgba(232,139,46,0.55)" stroke-width="1.2"/>
      <circle cx="132" cy="${liquidTop + 48}" r="4" fill="#E88B2E" opacity="0.8"/>
    </g>`;
  }
  // cubes / extra
  const count = iceId === 'extra' ? 4 : 2;
  let cubes = '';
  for (let i = 0; i < count; i++) {
    const x = i % 2 === 0 ? 92 : 119;
    const y = Math.min(geom.bottomY - 38, liquidTop + 10 + i * 26);
    const rot = i % 2 === 0 ? -12 : 14;
    cubes += `<rect x="${x}" y="${y}" width="28" height="26" rx="5" transform="rotate(${rot} ${x + 14} ${y + 13})" fill="rgba(234,245,248,0.2)" stroke="rgba(255,255,255,0.44)" stroke-width="1.1"/>`;
  }
  return cubes;
}

function renderGarnishes(garnishes = [], geom) {
  const rx = geom.cx + geom.rimW - 4;
  const ry = geom.rimY;
  return garnishes.slice(0, 3).map((g, idx) => {
    const off = idx * -14;
    if (g === 'orange') {
      return `<g transform="translate(${rx - 6 + off}, ${ry - 2})">
        <circle r="18" fill="#E88B2E" stroke="#F6C27D" stroke-width="2"/>
        <circle r="13" fill="#D9741E"/>
        <path d="M-12 0 L12 0 M0 -12 L0 12 M-9 -9 L9 9 M9 -9 L-9 9" stroke="rgba(255,235,200,0.6)" stroke-width="1"/>
      </g>`;
    }
    if (g === 'lime') {
      return `<g transform="translate(${rx - 6 + off}, ${ry})">
        <circle r="15" fill="#639E47" stroke="#A7D48C" stroke-width="2"/>
        <circle r="10.5" fill="#82BC62"/>
        <path d="M-9 0 L9 0 M0 -9 L0 9" stroke="rgba(235,255,220,0.55)" stroke-width="1"/>
      </g>`;
    }
    if (g === 'lemon') {
      return `<g transform="translate(${geom.cx - geom.rimW + 8 - off}, ${ry - 2}) rotate(-28)">
        <path d="M-14 2 Q0 -14 14 2 Q6 10 -6 4 Z" fill="#F0D866" stroke="#FFF2A8" stroke-width="1.4"/>
      </g>`;
    }
    if (g === 'rosemary') {
      return `<g transform="translate(${geom.cx + 16 + off}, ${ry - 26}) rotate(18)">
        <line x1="0" y1="0" x2="-4" y2="54" stroke="#5A7753" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M-1 8 L-10 2 M-1 14 L8 9 M-2 20 L-11 15 M-2 26 L7 21 M-3 32 L-11 27 M-3 38 L6 33" stroke="#6E9465" stroke-width="2" stroke-linecap="round"/>
      </g>`;
    }
    if (g === 'mint') {
      return `<g transform="translate(${geom.cx - 10 - off}, ${ry - 10}) rotate(-18)">
        <ellipse cx="-7" cy="2" rx="9" ry="5" fill="#4E8B57" transform="rotate(-24 -7 2)"/>
        <ellipse cx="7" cy="2" rx="9" ry="5" fill="#5DA267" transform="rotate(24 7 2)"/>
        <ellipse cx="0" cy="-6" rx="6" ry="9" fill="#6BB574"/>
      </g>`;
    }
    if (g === 'cherry') {
      return `<g transform="translate(${geom.cx + 10}, ${ry + 6})">
        <path d="M0 0 Q10 -22 22 -28" fill="none" stroke="#8C4044" stroke-width="1.4"/>
        <circle cx="0" cy="0" r="7.5" fill="#9E1E2C" stroke="#D1515C" stroke-width="1"/>
        <circle cx="-2.5" cy="-2.5" r="2" fill="rgba(255,255,255,0.45)"/>
      </g>`;
    }
    if (g === 'cucumber') {
      return `<g transform="translate(${geom.cx - 14}, ${ry - 12}) rotate(-10)">
        <rect x="-4" y="0" width="9" height="46" rx="4" fill="#6FB079" stroke="#3F784B" stroke-width="1.5"/>
        <rect x="-1" y="2" width="3" height="42" rx="1.5" fill="#9BD1A2"/>
      </g>`;
    }
    if (g === 'olive') {
      return `<g transform="translate(${geom.cx + 4}, ${ry + 10})">
        <line x1="-18" y1="-28" x2="10" y2="18" stroke="#7DD3FC" stroke-width="1.6"/>
        <ellipse cx="0" cy="0" rx="8" ry="6" fill="#7F904D" stroke="#A6B76F" stroke-width="1"/>
        <circle cx="3.5" cy="0" r="2.2" fill="#B63A32"/>
      </g>`;
    }
    return '';
  }).join('');
}

function renderBubbles(geom, liquidTop) {
  let out = '';
  for (let i = 0; i < 16; i++) {
    const x = geom.cx - (geom.rimW * 0.55) + ((i * 17) % (geom.rimW * 1.1));
    const y = liquidTop + 8 + ((i * 23) % Math.max(18, geom.bottomY - liquidTop - 16));
    const r = 1 + (i % 3) * 0.7;
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="rgba(255,255,255,0.42)"/>`;
  }
  return out;
}

export const OVERPOUR_LIMIT_ML = 180;

export function renderDrinkPreview(spec = {}, opts = {}) {
  const {
    items = [],
    glassId = 'whisky',
    iceId = 'cubes',
    servingId = 'mixed',
    garnishes = [],
  } = spec;

  const size = opts.size || 'lg';
  const uid = opts.uid || `g-${Math.random().toString(36).slice(2, 8)}`;
  const geom = GLASS_GEOM[glassId] || GLASS_GEOM.whisky;
  const glass = getGlass(glassId);

  const liquidMl = items.reduce((s, e) => s + toMl(e.qty, e.unit), 0);
  // 180 ml is the exact final glass volume (x + y = 180 ml); only visually overpour if forced > 180.5 ml
  const isOverpour = liquidMl > OVERPOUR_LIMIT_ML + 0.5;
  const fillRatio = liquidMl > 0
    ? (isOverpour ? 1.0 : Math.max(0.22, Math.min(0.88, (liquidMl / OVERPOUR_LIMIT_ML) * 0.88)))
    : 0;
  const span = geom.bottomY - geom.topY;
  const liquidTop = geom.bottomY - span * fillRatio;

  const isLayered = servingId === 'layered' && items.length >= 2;
  const hasBubbles = items.some((e) => getIngredient(e.ingredientId)?.carbonated);

  let liquidMarkup = '';
  if (liquidMl > 0) {
    if (isLayered) {
      // Sort heavier density liquids to the bottom for realistic layered builds
      const sorted = [...items]
        .map((e) => ({ ...e, ing: getIngredient(e.ingredientId), ml: toMl(e.qty, e.unit) }))
        .filter((e) => e.ing && e.ml > 0)
        .sort((a, b) => (b.ing.density || 1) - (a.ing.density || 1));

      let cursorY = geom.bottomY;
      liquidMarkup = sorted.map((s) => {
        const h = (s.ml / liquidMl) * (span * fillRatio);
        const y = cursorY - h;
        cursorY = y;
        return `<rect x="20" y="${y.toFixed(1)}" width="200" height="${(h + 2).toFixed(1)}" fill="${s.ing.color}" opacity="${Math.max(0.55, s.ing.opacity || 0.75)}"/>`;
      }).join('');
    } else {
      const blended = blendLiquidColors(items);
      liquidMarkup = `
        <linearGradient id="liq-${uid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${blended.color}" stop-opacity="${Math.max(0.32, blended.opacity - 0.14)}"/>
          <stop offset="100%" stop-color="${blended.color}" stop-opacity="${blended.opacity}"/>
        </linearGradient>
        <rect x="20" y="${liquidTop.toFixed(1)}" width="200" height="${(geom.bottomY - liquidTop + 12).toFixed(1)}" fill="url(#liq-${uid})"/>
      `;
    }
    liquidMarkup += `<line x1="20" y1="${liquidTop.toFixed(1)}" x2="220" y2="${liquidTop.toFixed(1)}" stroke="rgba(255,255,255,0.34)" stroke-width="1.5"/>`;
  }

  const blendedInfo = blendLiquidColors(items);
  const blendedHalo = blendedInfo.color;
  const maxW = size === 'sm' ? '74px' : size === 'md' ? '150px' : '260px';

  // Overpour visual layer (rim bulge + dual cascading spills + falling drops + coaster puddle)
  const leftRimX = geom.cx - geom.rimW + 2;
  const rightRimX = geom.cx + geom.rimW - 2;
  const spillEndY = geom.stem ? geom.bottomY + 12 : 250;
  const overpourMarkup = isOverpour ? `
    <g aria-label="Glass overpouring">
      <!-- Spreading puddle on table / coaster -->
      <ellipse class="overpour-puddle" cx="${geom.cx}" cy="256" rx="${Math.max(66, geom.rimW + 26)}" ry="11" fill="${blendedHalo}" opacity="0.72" filter="url(#neon-${uid})"/>
      <ellipse cx="${geom.cx}" cy="256" rx="${Math.max(46, geom.rimW + 8)}" ry="6.5" fill="rgba(255,255,255,0.22)"/>

      <!-- Overflowing convex meniscus crowning the rim -->
      <path d="M${leftRimX - 2} ${geom.rimY + 2} Q${geom.cx} ${geom.rimY - 11} ${rightRimX + 2} ${geom.rimY + 2} L${rightRimX + 2} ${geom.rimY + 7} L${leftRimX - 2} ${geom.rimY + 7} Z" fill="${blendedHalo}" opacity="0.92"/>
      <path d="M${leftRimX + 10} ${geom.rimY - 1} Q${geom.cx} ${geom.rimY - 7} ${rightRimX - 10} ${geom.rimY - 1}" fill="none" stroke="rgba(255,255,255,0.52)" stroke-width="1.6" stroke-linecap="round"/>

      <!-- Left outer glass spill stream -->
      <path d="M${leftRimX + 2} ${geom.rimY + 1} C${leftRimX - 7} ${geom.rimY + 6}, ${leftRimX - 8} ${geom.rimY + 26}, ${leftRimX - 3} ${Math.min(spillEndY, geom.rimY + 78)}" fill="none" stroke="${blendedHalo}" stroke-width="6.5" stroke-linecap="round" opacity="0.92"/>
      <path class="overpour-spill" d="M${leftRimX + 2} ${geom.rimY + 1} C${leftRimX - 7} ${geom.rimY + 6}, ${leftRimX - 8} ${geom.rimY + 26}, ${leftRimX - 3} ${spillEndY}" fill="none" stroke="${blendedHalo}" stroke-width="4" stroke-linecap="round" opacity="0.88"/>
      <path class="overpour-spill" d="M${leftRimX + 2} ${geom.rimY + 2} C${leftRimX - 6} ${geom.rimY + 7}, ${leftRimX - 7} ${geom.rimY + 26}, ${leftRimX - 3} ${spillEndY}" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="1.5" stroke-linecap="round"/>

      <!-- Right outer glass spill stream -->
      <path d="M${rightRimX - 2} ${geom.rimY + 1} C${rightRimX + 8} ${geom.rimY + 6}, ${rightRimX + 9} ${geom.rimY + 30}, ${rightRimX + 3} ${Math.min(spillEndY, geom.rimY + 96)}" fill="none" stroke="${blendedHalo}" stroke-width="7" stroke-linecap="round" opacity="0.92"/>
      <path class="overpour-spill" d="M${rightRimX - 2} ${geom.rimY + 1} C${rightRimX + 8} ${geom.rimY + 6}, ${rightRimX + 9} ${geom.rimY + 30}, ${rightRimX + 3} ${spillEndY}" fill="none" stroke="${blendedHalo}" stroke-width="4.2" stroke-linecap="round" opacity="0.88"/>
      <path class="overpour-spill" d="M${rightRimX - 2} ${geom.rimY + 2} C${rightRimX + 7} ${geom.rimY + 7}, ${rightRimX + 8} ${geom.rimY + 30}, ${rightRimX + 3} ${spillEndY}" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="1.5" stroke-linecap="round"/>

      <!-- Animated falling droplets -->
      <circle class="overpour-drop" cx="${leftRimX - 5}" cy="${Math.min(208, geom.rimY + 66)}" r="3.4" fill="${blendedHalo}"/>
      <circle class="overpour-drop d2" cx="${rightRimX + 5}" cy="${Math.min(204, geom.rimY + 84)}" r="3.8" fill="${blendedHalo}"/>
      <circle class="overpour-drop d3" cx="${rightRimX + 10}" cy="${Math.min(206, geom.rimY + 52)}" r="2.6" fill="${blendedHalo}"/>
    </g>
  ` : '';

  const coasterStroke = isOverpour ? '#FBBF24' : '#7DD3FC';

  return `
    <svg viewBox="0 0 240 272" style="width:100%;max-width:${maxW};height:auto;overflow:visible;" role="img" aria-label="${glass.name} preview${isOverpour ? ' (overpouring)' : ''}">
      <defs>
        <clipPath id="clip-${uid}"><path d="${geom.clip}"/></clipPath>
        <radialGradient id="halo-${uid}" cx="50%" cy="55%" r="50%">
          <stop offset="0%" stop-color="${blendedHalo}" stop-opacity="0.34"/>
          <stop offset="65%" stop-color="${isOverpour ? '#FBBF24' : '#38BDF8'}" stop-opacity="0.14"/>
          <stop offset="100%" stop-color="${blendedHalo}" stop-opacity="0"/>
        </radialGradient>
        <filter id="neon-${uid}" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.2" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      <!-- Warm lounge halo & coaster -->
      ${size === 'lg' ? `<ellipse cx="120" cy="170" rx="92" ry="72" fill="url(#halo-${uid})"/>` : ''}
      <ellipse cx="120" cy="254" rx="${geom.stem ? 46 : Math.max(40, geom.rimW - 4)}" ry="7" fill="rgba(0,0,0,0.52)"/>
      ${size === 'lg' ? `<ellipse cx="120" cy="256" rx="70" ry="9.5" fill="none" stroke="${coasterStroke}" stroke-width="1.4" opacity="0.88" filter="url(#neon-${uid})"/>` : ''}

      <!-- Stem / foot if stemmed -->
      ${geom.stem}

      <!-- Glass interior fill + liquid + ice + bubbles -->
      <path d="${geom.outline}" fill="rgba(245,241,232,0.035)"/>
      <g clip-path="url(#clip-${uid})">
        ${liquidMarkup}
        ${liquidMl > 0 && hasBubbles ? renderBubbles(geom, liquidTop) : ''}
        ${renderIce(iceId, geom, liquidMl > 0 ? liquidTop : geom.bottomY - 64)}
        ${geom.base}
      </g>

      <!-- Overpour cascading streams, droplets & puddle (>= 180 ml) -->
      ${overpourMarkup}

      <!-- Garnish overlay -->
      ${renderGarnishes(garnishes, geom)}

      <!-- Glass rim & specular highlight -->
      <path d="${geom.outline}" fill="none" stroke="${isOverpour ? 'rgba(253,224,71,0.72)' : 'rgba(186,230,253,0.68)'}" stroke-width="1.8" stroke-linejoin="round" ${size === 'lg' ? `filter="url(#neon-${uid})"` : ''}/>
      <line x1="${geom.cx - geom.rimW + 10}" y1="${geom.rimY + 12}" x2="${geom.cx - geom.rimW + 14}" y2="${Math.min(geom.bottomY - 12, geom.rimY + 95)}" stroke="rgba(255,255,255,0.28)" stroke-width="2.4" stroke-linecap="round"/>
    </svg>
  `;
}
