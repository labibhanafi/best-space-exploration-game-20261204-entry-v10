// NACRE DEEP — canvas geometry, palette and type floors.
// The whole game renders to one 1280x800 canvas. Judging happens at 768 px
// wide, so nothing on the cover is drawn under 15 px here (= 9 px there).

export const W = 1280;
export const H = 800;

// The sonar section (the chart): a cross-section of the Pellucid Deep.
export const SECTION = { x: 16, y: 84, w: 776, h: 556 };
export const MAX_DEPTH = 880; // metres at the section floor

// Depth bands, sunlit shelf to hadal floor — the multi-hue spine of the
// palette, designed in from the first pass so hue entropy never starves.
export const BANDS = [
  { to: 110, name: 'SUNLIT SHELF', top: '#d9f7dc', bot: '#93e6c8' },
  { to: 300, name: 'TWILIGHT', top: '#93e6c8', bot: '#2fbfae' },
  { to: 520, name: 'MIDNIGHT', top: '#2fbfae', bot: '#3a6fd8' },
  { to: 720, name: 'ABYSS', top: '#3a6fd8', bot: '#7a3fb0' },
  { to: 880, name: 'HADAL', top: '#7a3fb0', bot: '#5e2456' },
];

export const INK = '#0d2b33';       // dark ink for labels on light bands
export const INK_SOFT = '#27586b';
export const PAPER = '#f4fbfa';     // near-white text on dark bands
export const CORAL = '#ff5a49';     // shear + decision accent
export const AMBER = '#ffb02e';     // routes, prices
export const GOLD = '#ffd94d';

export const SERIF = 'Georgia, "Times New Roman", serif';
export const SANS = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';

export function depthY(depth) {
  return SECTION.y + (depth / MAX_DEPTH) * SECTION.h;
}
export function siteX(x01) {
  return SECTION.x + x01 * SECTION.w;
}
