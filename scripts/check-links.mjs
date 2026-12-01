#!/usr/bin/env node
/**
 * dist/ 内の HTML を走査し、内部リンク（href / src / srcset）が実在するファイルを指しているか確認する。
 * BASE_PATH を付けてビルドした場合も、その接頭辞を取り除いて検証する。
 * 外部リンクは数だけ数える（ネットワークに依存させないため。外部リンクの確認は docs/SOURCES.md の手順で行う）。
 */
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve('dist');
const base = (process.env.BASE_PATH ?? '/').replace(/\/$/, '');
const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) walk(p);
    else if (f.name.endsWith('.html')) files.push(p);
  }
})(dist);

const attr = /(?:href|src)="([^"]+)"|srcset="([^"]+)"/g;
let internal = 0;
let external = 0;
const broken = [];
for (const file of files) {
  const html = fs.readFileSync(file, 'utf-8');
  for (const m of html.matchAll(attr)) {
    const urls = m[1] ? [m[1]] : m[2].split(',').map((s) => s.trim().split(/\s+/)[0]);
    for (const raw of urls) {
      const u = raw.replace(/&amp;/g, '&');
      if (/^(https?:)?\/\//.test(u)) {
        external++;
        continue;
      }
      if (/^(mailto:|tel:|data:|#|javascript:)/.test(u)) continue;
      if (!u.startsWith('/')) continue; // 相対リンクは使わない方針
      internal++;
      if (base && !u.startsWith(base + '/') && u !== base) {
        broken.push(`${path.relative(dist, file)} → ${u}（base ${base} が付いていません）`);
        continue;
      }
      let p = decodeURIComponent(u.slice(base.length).split(/[?#]/)[0]);
      let target = path.join(dist, p);
      if (p.endsWith('/')) target = path.join(target, 'index.html');
      if (!fs.existsSync(target)) broken.push(`${path.relative(dist, file)} → ${u}`);
    }
  }
}
console.log(`HTML ${files.length} files / internal links ${internal} / external links ${external}`);
if (broken.length) {
  console.error(`Broken internal links (${broken.length}):\n  ` + [...new Set(broken)].join('\n  '));
  process.exit(1);
}
console.log('OK: all internal links resolve');
