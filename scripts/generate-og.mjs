#!/usr/bin/env node
/**
 * OGP 画像（1200x630）を等高線 SVG から生成する。
 *   node scripts/generate-og.mjs
 * 文字はシステムフォントで描画されるため、生成環境によって書体が変わる。
 */
import fs from 'node:fs';
import sharp from 'sharp';

const meta = JSON.parse(fs.readFileSync('src/data/terrain-meta.json', 'utf-8'));
const svg = fs.readFileSync('public/terrain/yokoze-contours.svg', 'utf-8');
const inner = svg.replace(/^[\s\S]*?<g class="lines"/, '<g class="lines"').replace(/<\/svg>\s*$/, '');
const [W, H] = meta.size;
// 武甲山付近を中心に切り出す
const n = 256 * 2 ** meta.zoom;
const sx = ((meta.town.maxAt[0] + 180) / 360) * n - meta.svgOriginPx[0];
const s = Math.sin((meta.town.maxAt[1] * Math.PI) / 180);
const sy = (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n - meta.svgOriginPx[1];
const vbw = 1000, vbh = 525;
const vx = Math.max(0, Math.min(W - vbw, sx - vbw * 0.62));
const vy = Math.max(0, Math.min(H - vbh, sy - vbh * 0.5));

const out = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#111B18"/>
  <svg x="0" y="0" width="1200" height="630" viewBox="${vx} ${vy} ${vbw} ${vbh}" preserveAspectRatio="xMidYMid slice">${inner}</svg>
  <rect width="1200" height="630" fill="#111B18" opacity="0.35"/>
  <text x="64" y="470" font-family="Helvetica Neue, Helvetica, Arial" font-weight="700" font-size="150" letter-spacing="-6" fill="#F2F0E7">Yokoze Field.</text>
  <text x="68" y="546" font-family="Hiragino Sans, Noto Sans JP, sans-serif" font-weight="700" font-size="34" fill="#F2F0E7">横瀬部　横瀬を、私たちのフィールドに。</text>
  <text x="68" y="588" font-family="Menlo, monospace" font-size="18" fill="#A9B8AF">FURUHASHI LAB / AOYAMA GAKUIN UNIVERSITY　—　Contours: GSI DEM10B</text>
</svg>`;
await sharp(Buffer.from(out)).png({ compressionLevel: 9 }).toFile('public/og.png');
console.log('wrote public/og.png');
