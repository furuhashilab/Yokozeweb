import { getCollection, getEntries, type CollectionEntry } from 'astro:content';
import { isPublishable } from '../../scripts/image-policy.mjs';

/**
 * 公開ビルドに含めるのは「draft: false かつ verificationStatus: verified」のものだけ。
 * 画像は scripts/image-policy.mjs の公開条件（掲載許可・人物なし・写り込み確認済み）を満たすものだけ。
 *   → HTML に出さないだけでなく、配信ファイル自体も src/integrations/approved-photos.mjs が同じ条件で選別する。
 * 地点は verified かつ座標を持つものだけ。
 */
export const isPublic = (d: { draft?: boolean; verificationStatus?: string }) =>
  d.draft === false && d.verificationStatus === 'verified';

export async function getActivities() {
  const all = await getCollection('activities', ({ data }) => isPublic(data));
  return all.sort((a, b) => a.data.order - b.data.order);
}

export async function getStories() {
  const all = await getCollection('stories', ({ data }) => isPublic(data));
  return all.sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}

export async function getLocations() {
  return getCollection(
    'locations',
    ({ data }) => data.verificationStatus === 'verified' && data.latitude !== null && data.longitude !== null,
  );
}

export async function resolveImages(refs: { collection: 'images'; id: string }[] = []) {
  if (!refs.length) return [];
  const items = await getEntries(refs);
  return items.filter((i): i is CollectionEntry<'images'> => !!i && isPublishable(i.data));
}

export async function getImage(id: string) {
  const all = await getCollection('images');
  const img = all.find((i) => i.id === id);
  return img && isPublishable(img.data) ? img : undefined;
}

export const TAGS = {
  agriculture: { ja: '農業・自然', en: 'Agriculture' },
  community: { ja: '地域共創', en: 'Community' },
  creative: { ja: '制作・デザイン', en: 'Creative' },
  fieldwork: { ja: 'フィールドワーク', en: 'Fieldwork' },
} as const;
export type TagKey = keyof typeof TAGS;

export const ACTIVITY_TYPES = {
  official: '横瀬部の自主活動',
  collaborative: '共同活動',
  related: '関連活動',
} as const;

const fmt = new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' });
export function formatDate(d: Date): string {
  // 2026.10.20 の形
  const p = fmt.formatToParts(d);
  const get = (t: string) => p.find((x) => x.type === t)?.value ?? '';
  return `${get('year')}.${get('month')}.${get('day')}`;
}
export const isoDate = (d: Date) => d.toISOString().slice(0, 10);
