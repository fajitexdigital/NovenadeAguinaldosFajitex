/**
 * Caja de regalo de satín en SVG (paramétrica).
 * Tapa, cinta y lazo son grupos independientes para animar la apertura.
 */
import { PALETTE } from '../data/presentation.js';

let uid = 0;
const SHAPES = {
  square: { w: 150, h: 112, lidH: 26 },
  tall: { w: 124, h: 140, lidH: 24 },
  wide: { w: 176, h: 96, lidH: 24 },
  grand: { w: 168, h: 128, lidH: 28 },
};

export function giftBoxSVG({ color = 'rojo', ribbon = 'marfil', shape = 'square', label = '' } = {}) {
  const id = `gb${++uid}`;
  const c = PALETTE[color];
  const r = PALETTE[ribbon];
  const s = SHAPES[shape] || SHAPES.square;
  const VW = 200, VH = 232;
  const bx = (VW - s.w) / 2;
  const by = VH - 14 - s.h; // base del cuerpo
  const lidOver = 7;
  const lx = bx - lidOver, lw = s.w + lidOver * 2, ly = by - s.lidH + 4;
  const rw = Math.round(s.w * 0.15); // ancho de cinta
  const rx = VW / 2 - rw / 2;
  const cx = VW / 2, cy = ly + 2;

  return `
<svg class="gbox" viewBox="0 0 ${VW} ${VH}" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${c.dark}"/><stop offset=".18" stop-color="${c.base}"/>
      <stop offset=".42" stop-color="${c.light}"/><stop offset=".58" stop-color="${c.base}"/>
      <stop offset="1" stop-color="${c.deep}"/>
    </linearGradient>
    <linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${c.light}"/><stop offset=".55" stop-color="${c.base}"/><stop offset="1" stop-color="${c.dark}"/>
    </linearGradient>
    <linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${r.dark}"/><stop offset=".35" stop-color="${r.light}"/>
      <stop offset=".6" stop-color="${r.base}"/><stop offset="1" stop-color="${r.deep}"/>
    </linearGradient>
    <linearGradient id="${id}k" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${r.light}"/><stop offset=".5" stop-color="${r.base}"/><stop offset="1" stop-color="${r.deep}"/>
    </linearGradient>
    <radialGradient id="${id}g" cx=".5" cy="1" r=".9">
      <stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".5" stop-color="#fff6ee" stop-opacity=".35"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <ellipse class="gbox-shadow" cx="${cx}" cy="${VH - 12}" rx="${s.w * 0.56}" ry="7" fill="#1a0a12" opacity=".22"/>
  <g class="gbox-glow"><ellipse cx="${cx}" cy="${by + 2}" rx="${s.w * 0.62}" ry="${s.h * 0.75}" fill="url(#${id}g)"/></g>
  <g class="gbox-body">
    <rect x="${bx}" y="${by}" width="${s.w}" height="${s.h}" fill="url(#${id}b)"/>
    <rect x="${bx}" y="${by}" width="${s.w}" height="10" fill="#000" opacity=".16"/>
    <rect class="gbox-ribbon-v" x="${rx}" y="${by}" width="${rw}" height="${s.h}" fill="url(#${id}r)"/>
    ${label !== '' ? `<g class="gbox-tag">
      <rect x="${cx - 28}" y="${by + s.h * 0.52 - 21}" width="56" height="42" fill="#FFFFFF"/>
      <rect x="${cx - 24}" y="${by + s.h * 0.52 - 17}" width="48" height="34" fill="none" stroke="${c.base}" stroke-width=".8"/>
      <text class="gbox-num" x="${cx}" y="${by + s.h * 0.52 + 10}" text-anchor="middle" fill="${c.base}">${label}</text>
    </g>` : ''}
  </g>
  <g class="gbox-lid">
    <rect x="${lx}" y="${ly}" width="${lw}" height="${s.lidH}" fill="url(#${id}l)"/>
    <rect x="${lx}" y="${ly + s.lidH - 3}" width="${lw}" height="3" fill="#000" opacity=".18"/>
    <rect x="${rx}" y="${ly}" width="${rw}" height="${s.lidH}" fill="url(#${id}r)"/>
    <g class="gbox-bow">
      <path class="bow-l" d="M${cx} ${cy} C ${cx - 22} ${cy - 34}, ${cx - 58} ${cy - 30}, ${cx - 50} ${cy - 8} C ${cx - 44} ${cy + 6}, ${cx - 16} ${cy + 2}, ${cx} ${cy} Z" fill="url(#${id}k)"/>
      <path class="bow-r" d="M${cx} ${cy} C ${cx + 22} ${cy - 34}, ${cx + 58} ${cy - 30}, ${cx + 50} ${cy - 8} C ${cx + 44} ${cy + 6}, ${cx + 16} ${cy + 2}, ${cx} ${cy} Z" fill="url(#${id}k)"/>
      <path class="bow-tl" d="M${cx - 3} ${cy + 2} C ${cx - 14} ${cy + 16}, ${cx - 22} ${cy + 26}, ${cx - 34} ${cy + 34} L ${cx - 24} ${cy + 36} L ${cx - 22} ${cy + 44} C ${cx - 12} ${cy + 30}, ${cx - 6} ${cy + 18}, ${cx + 1} ${cy + 3} Z" fill="url(#${id}r)"/>
      <path class="bow-tr" d="M${cx + 3} ${cy + 2} C ${cx + 14} ${cy + 16}, ${cx + 22} ${cy + 26}, ${cx + 34} ${cy + 34} L ${cx + 24} ${cy + 36} L ${cx + 22} ${cy + 44} C ${cx + 12} ${cy + 30}, ${cx + 6} ${cy + 18}, ${cx - 1} ${cy + 3} Z" fill="url(#${id}r)"/>
      <ellipse cx="${cx}" cy="${cy}" rx="8" ry="6.5" fill="url(#${id}k)"/>
      <path d="M${cx - 30} ${cy - 16} C ${cx - 22} ${cy - 22}, ${cx - 12} ${cy - 14}, ${cx - 6} ${cy - 4}" stroke="#000" stroke-opacity=".12" stroke-width="1.2" fill="none"/>
      <path d="M${cx + 30} ${cy - 16} C ${cx + 22} ${cy - 22}, ${cx + 12} ${cy - 14}, ${cx + 6} ${cy - 4}" stroke="#000" stroke-opacity=".12" stroke-width="1.2" fill="none"/>
    </g>
  </g>
</svg>`;
}
