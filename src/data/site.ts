/** サイト共通の定義。ナビゲーションと、確認済みの外部リンクだけを置く。 */
export const NAV = [
  { href: '/', en: 'Home', ja: 'トップ' },
  { href: '/about/', en: 'About', ja: '横瀬部について' },
  { href: '/activities/', en: 'Activities', ja: '活動' },
  { href: '/map/', en: 'Field Map', ja: 'フィールドマップ' },
  { href: '/stories/', en: 'Stories', ja: '活動記録' },
  { href: '/contact/', en: 'Contact', ja: 'お問い合わせ' },
] as const;

/**
 * 外部リンク：2026-11-30 に到達を確認したもの（docs/SOURCES.md）。
 * medium.com は自動アクセスを 403 で拒否するが、ブラウザでの表示は確認済み。
 */
export const EXTERNAL = [
  { label: '古橋研究室 Medium', url: 'https://medium.com/furuhashilab' },
  { label: '古橋研究室 ウェブサイト', url: 'https://furuhashilab.com/' },
  { label: '古橋研究室 GitHub', url: 'https://github.com/furuhashilab' },
  { label: '青山学院大学', url: 'https://www.aoyama.ac.jp/' },
  { label: 'このサイトのリポジトリ（GitHub）', url: 'https://github.com/furuhashilab/Yokozeweb' },
  {
    label: '不具合を報告する（GitHub Issues）',
    url: 'https://github.com/furuhashilab/Yokozeweb/issues/new?labels=bug',
  },
] as const;
