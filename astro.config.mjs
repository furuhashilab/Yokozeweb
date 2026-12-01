// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import approvedPhotos from './src/integrations/approved-photos.mjs';

/**
 * GitHub Pages のプロジェクトサイト（https://<user>.github.io/<repo>/）でも
 * 画像・リンク・地図データが壊れないよう、site と base を環境変数で切り替える。
 *   SITE_URL  例: https://furuhashilab.github.io
 *   BASE_PATH 例: /yokozebu-website   （ルート公開なら未設定 or "/"）
 */
const site = process.env.SITE_URL ?? 'http://localhost:4321';
const base = process.env.BASE_PATH ?? '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  // CSS は小さいので HTML に埋め込み、描画を止めるリクエストを減らす
  build: { format: 'directory', inlineStylesheets: 'always' },
  // approvedPhotos: 公開条件を満たす写真だけを dist にコピーする（YK-02）
  integrations: [sitemap(), approvedPhotos()],
  vite: {
    plugins: [tailwindcss()],
    // MapLibre（約 1.1MB、gzip 約 300KB）は Field Map が画面に近づいたときだけ動的に読み込むため、警告の閾値を上げる
    build: { chunkSizeWarningLimit: 1200 },
  },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
});
