import meta from '../data/terrain-meta.json';

export const terrain = meta;

/** 経緯度を「35.9516°N」のような表記に */
export const lat = (v: number) => `${v.toFixed(4)}°N`;
export const lon = (v: number) => `${v.toFixed(4)}°E`;

/** 経緯度 → 等高線 SVG（z14 Web メルカトルピクセル, 原点平行移動済み）の座標 */
export function toSvg(lonDeg: number, latDeg: number): [number, number] {
  const n = 256 * 2 ** meta.zoom;
  const x = ((lonDeg + 180) / 360) * n;
  const s = Math.sin((latDeg * Math.PI) / 180);
  const y = (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n;
  return [x - meta.svgOriginPx[0], y - meta.svgOriginPx[1]];
}
