#!/usr/bin/env node
/**
 * 公開成果物（dist/）と画像台帳（src/data/images.json）を照合する（YK-02）。1 つでも不整合があれば exit 1。
 *
 * 1. dist/ 内の画像ファイルは、許可リスト（OGP・ファビコン）か、公開条件を満たす写真の配信ファイルだけ
 * 2. 公開条件を満たさない写真のファイルが dist/ のどこにもない（ファイル名だけでなく内容のハッシュでも照合）
 * 3. 公開条件を満たす写真の配信ファイルがすべて dist/ にある
 * 4. HTML が参照する写真は、公開条件を満たすものだけ
 * 5. public/ に写真（ラスター画像）が置かれていない（置くと公開条件と無関係に配信されるため）
 *
 * usage: node scripts/verify-images.mjs [distDir]
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { isPublishable, publicationIssues, variantFile, PHOTO_DIR_URL } from './image-policy.mjs';

const root = process.cwd();
const dist = path.resolve(process.argv[2] ?? 'dist');
const ledger = JSON.parse(fs.readFileSync(path.join(root, 'src/data/images.json'), 'utf-8'));
const MEDIA = path.join(root, 'media/landscapes');
const ORIGINALS = path.resolve(root, '../assets-original'); // ローカルにあるときだけ照合に使う
const RASTER = /\.(webp|jpe?g|png|gif|avif|heic|heif|tiff?|bmp)$/i;
const ALLOW = new Set(['og.png']); // dist/ 直下に置いてよい画像

const errors = [];
const walk = (d) =>
  fs.existsSync(d)
    ? fs.readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(path.join(d, f.name)) : [path.join(d, f.name)]))
    : [];
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');

if (!fs.existsSync(dist)) {
  console.error(`dist が見つかりません: ${dist}（先にビルドしてください）`);
  process.exit(1);
}

const approved = ledger.filter(isPublishable);
const blocked = ledger.filter((e) => !isPublishable(e));
const approvedFiles = new Set(approved.flatMap((e) => e.sizes.map((w) => `${PHOTO_DIR_URL}/${variantFile(e.id, w)}`)));

// 非公開写真の内容ハッシュ（media/ の配信ファイルと、あれば元写真）
const blockedHashes = new Map();
for (const e of blocked) {
  for (const f of walk(MEDIA).filter((f) => path.basename(f).startsWith(`${e.id}-`))) blockedHashes.set(sha(f), `${e.id}（${path.basename(f)}）`);
  const orig = path.join(ORIGINALS, e.original);
  if (fs.existsSync(orig)) blockedHashes.set(sha(orig), `${e.id}（元写真 ${e.original}）`);
}
// 台帳にない元写真も、dist に混入していないか確認する
if (fs.existsSync(ORIGINALS)) {
  for (const f of walk(ORIGINALS).filter((f) => RASTER.test(f))) {
    const h = sha(f);
    if (!blockedHashes.has(h)) blockedHashes.set(h, `元写真 ${path.basename(f)}`);
  }
}

// 1 & 2: dist の画像ファイル
const distFiles = walk(dist);
let imageCount = 0;
for (const f of distFiles) {
  const rel = path.relative(dist, f).split(path.sep).join('/');
  if (!RASTER.test(rel)) continue;
  imageCount++;
  if (!ALLOW.has(rel) && !approvedFiles.has(rel)) errors.push(`台帳で公開条件を満たさない画像が成果物にあります: ${rel}`);
  const hit = blockedHashes.get(sha(f));
  if (hit) errors.push(`非公開の写真と同じ内容のファイルが成果物にあります: ${rel} = ${hit}`);
}
for (const e of blocked) {
  for (const f of distFiles) {
    if (path.basename(f).startsWith(`${e.id}-`) && RASTER.test(f)) errors.push(`非公開の写真のファイル名が成果物にあります: ${path.relative(dist, f)}`);
  }
}

// 3: 公開対象の欠落
for (const rel of approvedFiles) {
  if (!fs.existsSync(path.join(dist, rel))) errors.push(`公開対象の写真が成果物にありません: ${rel}`);
}

// 4: HTML の参照
const htmlFiles = distFiles.filter((f) => f.endsWith('.html'));
const ref = new RegExp(`${PHOTO_DIR_URL}/([a-z0-9-]+)-(\\d+)\\.webp`, 'g');
for (const f of htmlFiles) {
  const html = fs.readFileSync(f, 'utf-8');
  for (const m of html.matchAll(ref)) {
    const rel = `${PHOTO_DIR_URL}/${m[1]}-${m[2]}.webp`;
    if (!approvedFiles.has(rel)) errors.push(`${path.relative(dist, f)} が公開条件を満たさない写真を参照しています: ${rel}`);
  }
  for (const e of blocked) {
    if (html.includes(`${PHOTO_DIR_URL}/${e.id}-`)) errors.push(`${path.relative(dist, f)} に非公開の写真 ${e.id} への参照があります`);
  }
}

// 5: public/ にラスター画像を置かない
for (const f of walk(path.join(root, 'public'))) {
  const rel = path.relative(path.join(root, 'public'), f).split(path.sep).join('/');
  if (RASTER.test(rel) && !ALLOW.has(rel)) errors.push(`public/ に画像があります（公開条件に関係なく配信されます）: public/${rel}`);
}

console.log(`台帳 ${ledger.length} 件（公開 ${approved.length} / 非公開 ${blocked.length}）、成果物の画像 ${imageCount} ファイル、HTML ${htmlFiles.length} ファイルを照合`);
for (const e of blocked) console.log(`  非公開: ${e.id} — ${publicationIssues(e).join(' / ')}`);
if (errors.length) {
  console.error(`NG: ${errors.length} 件の不整合\n  ` + [...new Set(errors)].join('\n  '));
  process.exit(1);
}
console.log('OK: 成果物の画像は台帳の公開条件と一致しています');
