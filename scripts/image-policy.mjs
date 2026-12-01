/**
 * 写真の公開条件（YK-01 / YK-02）。サイトの表示・ビルド時の配信・検証スクリプトが共通で使う唯一の判定。
 * scripts/optimize-images.py の is_publishable() も同じ条件にしている（食い違いは verify-images.mjs が検出する）。
 *
 * 公開してよい写真 =
 *   1. ウェブサイトへの掲載許可がある（webPublication.status === 'granted'）
 *   2. 人物が写っていない（containsPeople === false）
 *   3. 第三者の写り込み確認で問題が見つかっていない（thirdParty.status が下記のいずれか）
 *
 * 撮影者・著作権者（rightsHolderStatus）や再配布ライセンス（redistributionLicense）は掲載可否とは別に管理する。
 * 未確認でも「掲載許可」があれば掲載できるが、確認済みには変更しないこと。
 */

export const PHOTO_DIR_URL = 'images/landscapes';
export const THIRD_PARTY_OK = ['visual-check-no-issue', 'cleared'];

/** @param {any} entry images.json の 1 項目 */
export function publicationIssues(entry) {
  const issues = [];
  if (entry?.webPublication?.status !== 'granted') issues.push(`掲載許可が granted ではない（${entry?.webPublication?.status ?? '未設定'}）`);
  if (entry?.containsPeople !== false) issues.push('人物が写っている、または未確認');
  if (!THIRD_PARTY_OK.includes(entry?.thirdParty?.status)) issues.push(`第三者の写り込み確認が未完了（${entry?.thirdParty?.status ?? '未設定'}）`);
  return issues;
}

/** @param {any} entry */
export function isPublishable(entry) {
  return publicationIssues(entry).length === 0;
}

/** 配信ファイル名（例: buko-gold-800.webp） */
export const variantFile = (id, width) => `${id}-${width}.webp`;
