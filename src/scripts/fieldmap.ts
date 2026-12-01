import { prefersReducedMotion, isSmallScreen } from './lifecycle';
import type { Place } from '../lib/places';

/**
 * Field Map：MapLibre GL JS による横瀬町の地形と活動地点。
 * - 画面に近づくまで MapLibre 本体（約 1MB）を読み込まない
 * - 地図が使えない環境でも、同じ地点は HTML の一覧で閲覧できる
 * - 返り値の destroy() でマップとリスナーを破棄する（ページ遷移時）
 */
/*
 * 帰属表示（YK-09）。各データの利用条件（2026-12-01 確認）：
 *  - 地理院タイル：リアルタイム読み込みは出典の明示のみで申請不要。「国土地理院」「地理院タイル」等と記載し、
 *    地理院タイル一覧ページへリンクする（https://maps.gsi.go.jp/development/）
 *  - 国土数値情報 N03：CC BY 4.0（出典の明示）
 *  - OpenStreetMap：ODbL。「© OpenStreetMap contributors」と著作権ページへのリンク
 * 同じ内容を地図の下の HTML（FieldMap.astro の .fm-credits）にも常時表示している。
 */
const EXT = 'target="_blank" rel="noopener"';
const GSI_LIST = 'https://maps.gsi.go.jp/development/ichiran.html';
const ATTR = {
  pale: `<a href="${GSI_LIST}" ${EXT}>地理院タイル（淡色地図）</a>`,
  dem: `陰影：<a href="${GSI_LIST}" ${EXT}>地理院タイル（標高タイル）</a>`,
  contours: `等高線：<a href="${GSI_LIST}" ${EXT}>国土地理院 標高タイル（DEM10B）</a>を加工して作成`,
  boundary: `町域：<a href="https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N03-2025.html" ${EXT}>国土数値情報（行政区域データ）</a>（国土交通省）を加工して作成`,
  osm: `活動地点の座標：<a href="https://www.openstreetmap.org/copyright" ${EXT}>© OpenStreetMap contributors</a>（ODbL）`,
};

function loadCss(href: string): Promise<void> {
  if (document.querySelector(`link[data-maplibre]`)) return Promise.resolve();
  return new Promise((resolve) => {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = href;
    l.dataset.maplibre = '';
    l.onload = () => resolve();
    l.onerror = () => resolve();
    document.head.appendChild(l);
  });
}

export function setupFieldMap(root: HTMLElement): () => void {
  const canvas = root.querySelector<HTMLElement>('[data-fm-canvas]')!;
  const detail = root.querySelector<HTMLElement>('[data-fm-detail]')!;
  const places: Place[] = JSON.parse(root.querySelector('[data-fm-places]')!.textContent || '[]');
  const bounds = JSON.parse(root.dataset.bounds!) as [number, number, number, number];
  const base = root.dataset.base!;
  const mode = root.dataset.mode;
  const items = [...root.querySelectorAll<HTMLElement>('[data-place]')];
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-fm-select]')];
  const reduced = prefersReducedMotion();

  let map: import('maplibre-gl').Map | undefined;
  const markers = new Map<string, { el: HTMLElement; marker: import('maplibre-gl').Marker }>();
  let destroyed = false;
  const off: (() => void)[] = [];

  /* ---------- 選択（地図がなくても動く） ---------- */
  function select(id: string, fly = true) {
    const p = places.find((x) => x.id === id);
    if (!p) return;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.fmSelect === id)));
    markers.forEach((m, key) => m.el.classList.toggle('is-active', key === id));
    const tpl = root.querySelector<HTMLTemplateElement>(`template[data-detail="${id}"]`);
    if (tpl) detail.replaceChildren(tpl.content.cloneNode(true));
    if (map && fly) {
      const opts = { center: [p.lng, p.lat] as [number, number], zoom: Math.max(map.getZoom(), 14.2) };
      if (reduced) map.jumpTo(opts);
      else map.flyTo({ ...opts, speed: 0.9 });
    }
  }
  buttons.forEach((b) => {
    const h = () => select(b.dataset.fmSelect!);
    b.addEventListener('click', h);
    off.push(() => b.removeEventListener('click', h));
  });

  /* ---------- 絞り込み ---------- */
  const tagInputs = [...root.querySelectorAll<HTMLInputElement>('input[name="fm-tag"]')];
  const yearSelect = root.querySelector<HTMLSelectElement>('select[name="fm-year"]');
  const count = root.querySelector<HTMLElement>('[data-fm-count]');
  function applyFilter() {
    const tags = tagInputs.filter((i) => i.checked).map((i) => i.value);
    const year = yearSelect?.value ?? '';
    let n = 0;
    for (const p of places) {
      const ok = (!tags.length || p.tags.some((t) => tags.includes(t))) && (!year || p.years.includes(Number(year)));
      if (ok) n++;
      items.find((i) => i.dataset.place === p.id)?.toggleAttribute('hidden', !ok);
      const m = markers.get(p.id);
      if (m) m.el.style.display = ok ? '' : 'none';
    }
    if (count) count.textContent = `${n} 地点を表示中`;
  }
  [...tagInputs, ...(yearSelect ? [yearSelect] : [])].forEach((el) => {
    el.addEventListener('change', applyFilter);
    off.push(() => el.removeEventListener('change', applyFilter));
  });

  const resetBtn = root.querySelector<HTMLButtonElement>('[data-fm-reset]');
  const reset = () => map?.fitBounds(bounds, { padding: 40, duration: reduced ? 0 : 900 });
  resetBtn?.addEventListener('click', reset);
  off.push(() => resetBtn?.removeEventListener('click', reset));

  /* ---------- 地図の遅延読み込み ---------- */
  async function load() {
    try {
      const [{ Map: MLMap, Marker, NavigationControl, AttributionControl, ScaleControl, setWorkerUrl }, worker] = await Promise.all([
        import('maplibre-gl'),
        // MapLibre v6 は本体と同じ場所の worker を探すため、Vite が出力した URL を明示する
        import('maplibre-gl/dist/maplibre-gl-worker.mjs?url'),
        // CSS は ?url で受け取り、地図を開くときにだけ <link> で読み込む（他ページの描画を妨げない）
        import('maplibre-gl/dist/maplibre-gl.css?url').then((m) => loadCss(m.default)),
      ]);
      setWorkerUrl(new URL(worker.default, location.href).href);
      if (destroyed) return;
      canvas.classList.add('is-ready');
      map = new MLMap({
        container: canvas,
        bounds,
        fitBoundsOptions: { padding: 40 },
        minZoom: 10,
        maxZoom: 17,
        maxBounds: [
          [bounds[0] - 0.12, bounds[1] - 0.1],
          [bounds[2] + 0.12, bounds[3] + 0.1],
        ],
        attributionControl: false,
        cooperativeGestures: mode === 'preview' || isSmallScreen(),
        locale: {
          'CooperativeGesturesHandler.WindowsHelpText': 'Ctrl キーを押しながらスクロールすると地図を拡大・縮小できます',
          'CooperativeGesturesHandler.MacHelpText': '⌘ キーを押しながらスクロールすると地図を拡大・縮小できます',
          'CooperativeGesturesHandler.MobileHelpText': '2本の指で地図を動かせます',
          'NavigationControl.ZoomIn': '拡大',
          'NavigationControl.ZoomOut': '縮小',
          'NavigationControl.ResetBearing': '北を上にする',
          'AttributionControl.ToggleAttribution': '地図の出典の表示を切り替える',
        },
        style: {
          version: 8,
          sources: {
            pale: {
              type: 'raster',
              tiles: ['https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png'],
              tileSize: 256,
              maxzoom: 18,
              attribution: ATTR.pale,
            },
            dem: {
              type: 'raster-dem',
              tiles: ['https://cyberjapandata.gsi.go.jp/xyz/dem_png/{z}/{x}/{y}.png'],
              tileSize: 256,
              maxzoom: 14,
              encoding: 'custom',
              redFactor: 655.36,
              greenFactor: 2.56,
              blueFactor: 0.01,
              baseShift: 0,
              attribution: ATTR.dem,
            },
            contours: { type: 'geojson', data: `${base}geojson/yokoze-contours.geojson`, attribution: ATTR.contours },
            boundary: { type: 'geojson', data: `${base}geojson/yokoze-boundary.geojson`, attribution: ATTR.boundary },
          },
          layers: [
            { id: 'bg', type: 'background', paint: { 'background-color': '#111B18' } },
            {
              id: 'pale',
              type: 'raster',
              source: 'pale',
              // 淡色地図をモノクロ反転してダークな下地にする（文字は明るく残る）
              paint: { 'raster-saturation': -1, 'raster-brightness-min': 1, 'raster-brightness-max': 0.08, 'raster-contrast': 0.15, 'raster-opacity': 0.55 },
            },
            {
              id: 'hillshade',
              type: 'hillshade',
              source: 'dem',
              paint: {
                'hillshade-shadow-color': '#060b09',
                'hillshade-highlight-color': '#81988C',
                'hillshade-accent-color': '#263D32',
                'hillshade-exaggeration': 0.35,
              },
            },
            {
              id: 'contour',
              type: 'line',
              source: 'contours',
              minzoom: 12.6, // 広域表示では主曲線だけにして線の密度を抑える
              filter: ['!', ['get', 'major']],
              paint: { 'line-color': '#81988C', 'line-opacity': 0.55, 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 0.35, 15, 0.9] },
            },
            {
              id: 'contour-major',
              type: 'line',
              source: 'contours',
              filter: ['get', 'major'],
              paint: { 'line-color': '#F2F0E7', 'line-opacity': 0.6, 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 0.7, 15, 1.5] },
            },
            {
              id: 'boundary',
              type: 'line',
              source: 'boundary',
              paint: { 'line-color': '#BCAB53', 'line-width': 1.5, 'line-dasharray': [1, 3] },
            },
          ],
        },
      });
      map.addControl(new NavigationControl({ showCompass: true, visualizePitch: false }), 'top-right');
      map.addControl(new ScaleControl({ unit: 'metric' }), 'bottom-left');
      map.addControl(
        new AttributionControl({
          compact: true,
          customAttribution: ATTR.osm,
        }),
        'bottom-right',
      );

      for (const p of places) {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'fm-pin';
        el.setAttribute('aria-label', `${p.name}（${p.activity.initiative ?? p.activity.title}）を選択`);
        const dot = document.createElement('i');
        dot.setAttribute('aria-hidden', 'true');
        const label = document.createElement('span');
        label.textContent = p.name;
        el.append(dot, label);
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          select(p.id, false);
        });
        const marker = new Marker({ element: el, anchor: 'left', offset: [-7, 0] }).setLngLat([p.lng, p.lat]).addTo(map);
        markers.set(p.id, { el, marker });
      }
      applyFilter();
      // 引いた表示では地点名が重なるため、選択中の地点以外の名前を隠す
      const syncLabels = () => canvas.classList.toggle('is-far', map!.getZoom() < 13.6);
      map.on('zoom', syncLabels);
      syncLabels();
      if (initial && places.some((p) => p.id === initial)) map.jumpTo({ center: [places.find((p) => p.id === initial)!.lng, places.find((p) => p.id === initial)!.lat], zoom: 14.5 });
      const active = buttons.find((b) => b.getAttribute('aria-pressed') === 'true');
      if (active) markers.get(active.dataset.fmSelect!)?.el.classList.add('is-active');
      // スマートフォンでは地図を覆わないよう帰属表示を折りたたんで始める（i ボタンで開ける）。
      // 同じ出典は地図の直下の HTML に常時表示しているので、折りたたんでも出典は見える。
      if (isSmallScreen()) {
        map.once('load', () => canvas.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show'));
      }
      map.on('error', (e) => console.warn('[fieldmap]', e.error?.message));
    } catch (err) {
      console.warn('[fieldmap] 地図を初期化できませんでした', err);
      canvas.classList.add('is-failed');
      canvas.innerHTML = '<p class="fm-fail">この環境では地図を表示できませんでした。地点は一覧から確認できます。</p>';
    }
  }

  // ?place=<id> で開いたときは、その地点を選んだ状態にする
  const initial = new URLSearchParams(location.search).get('place');
  if (initial && places.some((p) => p.id === initial)) select(initial, false);

  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        load();
      }
    },
    { rootMargin: '400px 0px' },
  );
  io.observe(canvas);

  return () => {
    destroyed = true;
    io.disconnect();
    off.forEach((f) => f());
    markers.forEach((m) => m.marker.remove());
    map?.remove();
  };
}
