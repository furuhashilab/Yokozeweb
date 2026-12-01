/**
 * 公表されている地物の情報（YK-03）。
 * DEM から算出した値（src/data/terrain-meta.json）とは別に管理し、表示するときは必ず出典を添える。
 */
export const BUKO = {
  name: '武甲山',
  /** 公表標高（m）。DEM10B の町域内最大値 1301.3 m とは別の値 */
  publishedElevation: 1304,
  source: '武甲山資料館「ハイキングコース」',
  sourceShort: '武甲山資料館',
  sourceUrl: 'https://www.bukohzan.jp/hike02.html',
  /** 出典ページで「標高1304メートル」の記載を確認した日 */
  checkedAt: '2026-12-01',
} as const;
