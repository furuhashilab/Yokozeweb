// @ts-check
/**
 * 承認済みの写真だけを配信する Astro インテグレーション（YK-02）。
 *
 * - 配信用 WebP は public/ ではなく media/landscapes/ に置く（public/ は無条件でビルド成果物にコピーされるため）。
 * - ビルド完了時に、images.json の公開条件（scripts/image-policy.mjs）を満たす写真だけを dist/images/landscapes/ にコピーする。
 *   media/ に古いファイルや非公開の写真が残っていても、台帳で公開条件を満たさなければ配信されない。
 * - 開発サーバーでも同じ条件で配信し、非公開の写真は 404 にする。
 * - 公開条件を満たす写真の配信ファイルが足りない場合はビルドを失敗させる。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isPublishable, variantFile, PHOTO_DIR_URL } from '../../scripts/image-policy.mjs';

const root = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));
const LEDGER = path.join(root, 'src/data/images.json');
const MEDIA = path.join(root, 'media/landscapes');

function approvedFiles() {
  const ledger = JSON.parse(fs.readFileSync(LEDGER, 'utf-8'));
  const files = new Set();
  for (const e of ledger) {
    if (!isPublishable(e)) continue;
    for (const w of e.sizes) files.add(variantFile(e.id, w));
  }
  return files;
}

/** @returns {import('astro').AstroIntegration} */
export default function approvedPhotos() {
  let base = '/';
  return {
    name: 'approved-photos',
    hooks: {
      'astro:config:done': ({ config }) => {
        base = config.base.endsWith('/') ? config.base : `${config.base}/`;
      },
      'astro:server:setup': ({ server }) => {
        const prefix = `${base}${PHOTO_DIR_URL}/`;
        server.middlewares.use((req, res, next) => {
          const url = (req.url ?? '').split('?')[0];
          if (!url.startsWith(prefix)) return next();
          const name = decodeURIComponent(url.slice(prefix.length));
          // 毎回台帳を読み直すので、開発中に承認状態を変えるとすぐ反映される
          if (name.includes('/') || !approvedFiles().has(name)) {
            res.statusCode = 404;
            res.end('Not found');
            return;
          }
          const file = path.join(MEDIA, name);
          if (!fs.existsSync(file)) {
            res.statusCode = 404;
            res.end('Not found');
            return;
          }
          res.setHeader('Content-Type', 'image/webp');
          fs.createReadStream(file).pipe(res);
        });
      },
      'astro:build:done': ({ dir, logger }) => {
        const outDir = path.join(fileURLToPath(dir), PHOTO_DIR_URL);
        fs.mkdirSync(outDir, { recursive: true });
        const files = approvedFiles();
        const missing = [];
        for (const name of files) {
          const src = path.join(MEDIA, name);
          if (!fs.existsSync(src)) {
            missing.push(name);
            continue;
          }
          fs.copyFileSync(src, path.join(outDir, name));
        }
        if (missing.length) {
          throw new Error(`[approved-photos] 公開対象の写真ファイルが media/landscapes にありません: ${missing.join(', ')}（scripts/optimize-images.py を実行してください）`);
        }
        logger.info(`承認済みの写真 ${files.size} ファイルを ${PHOTO_DIR_URL}/ に配置しました`);
      },
    },
  };
}
