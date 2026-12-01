/**
 * base（GitHub Pages のサブディレクトリ）を考慮したパスを返す。
 * 内部リンク・public/ 配下のアセット・fetch するデータはすべてこれを通す。
 */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

export function url(path = '/'): string {
  if (/^(https?:)?\/\//.test(path) || path.startsWith('#') || path.startsWith('mailto:')) return path;
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${BASE}${p}`;
}

export function isCurrent(pathname: string, href: string): boolean {
  const target = url(href);
  if (href === '/') return pathname === target || pathname === `${target}/` || pathname === BASE + '/';
  return pathname.startsWith(target);
}
