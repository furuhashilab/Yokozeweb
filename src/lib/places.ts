import { getActivities, getLocations, TAGS, type TagKey } from './content';
import { url } from './url';

/**
 * 地図に載せる地点：確認済みの Location と、それを参照する公開 Activity / 取り組みを結合する。
 * Location 側には活動情報を重複して持たせない（ID で引く）。
 */
export interface Place {
  id: string;
  name: string;
  lat: number;
  lng: number;
  note: string;
  coordinateSource: string;
  sourceUrl: string;
  evidenceUrl?: string;
  activity: { title: string; href: string; initiative?: string };
  tags: TagKey[];
  years: number[];
}

export async function getPlaces(): Promise<Place[]> {
  const [locations, activities] = await Promise.all([getLocations(), getActivities()]);
  const places: Place[] = [];
  for (const loc of locations) {
    for (const a of activities) {
      const ini = a.data.initiatives.find((i) => i.locations.some((l) => l.id === loc.id));
      const direct = a.data.locations.some((l) => l.id === loc.id);
      if (!ini && !direct) continue;
      places.push({
        id: loc.data.id,
        name: loc.data.name,
        lat: loc.data.latitude!,
        lng: loc.data.longitude!,
        note: loc.data.activityNote,
        coordinateSource: loc.data.coordinateSource,
        sourceUrl: loc.data.sourceUrl,
        evidenceUrl: loc.data.evidenceUrl,
        activity: {
          title: a.data.title,
          href: url(`/activities/${a.id}/${ini ? `#${ini.id}` : ''}`),
          initiative: ini?.title,
        },
        tags: (ini?.tags ?? a.data.tags) as TagKey[],
        years: a.data.fiscalYears,
      });
      break;
    }
  }
  return places;
}

export const tagLabel = (t: TagKey) => TAGS[t].ja;
