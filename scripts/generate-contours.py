#!/usr/bin/env python3
"""
横瀬町の等高線を国土地理院の標高タイルから生成する。

データソース
  - 標高: 国土地理院 標高タイル (DEM10B, PNG形式, zoom 14)
           https://cyberjapandata.gsi.go.jp/xyz/dem_png/{z}/{x}/{y}.png
           出典: 国土地理院「標高タイル（基盤地図情報数値標高モデル 10mメッシュ）」を加工して作成
  - 町域: 国土交通省 国土数値情報「行政区域データ」(N03, 2025-01-01, 埼玉県)
           https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N03-2025.html

座標参照系
  - 計算は地理院タイルのピクセル空間（Web メルカトル, EPSG:3857 と同じタイルグリッド）で行う。
  - GeoJSON は WGS84 経緯度 (EPSG:4326 相当。JGD2011 との差は Web 表示上無視できる) で出力。
  - SVG は Web メルカトル投影のピクセル座標（zoom 14 換算）を viewBox 原点に平行移動したもの。

使い方
  python3 -m venv .venv && .venv/bin/pip install -r scripts/requirements.txt
  .venv/bin/python scripts/generate-contours.py --n03 path/to/N03-20250101_11.geojson

出力
  public/terrain/yokoze-contours.svg          Hero / 背景用（50m 間隔, 250m ごとに主曲線クラス）
  public/geojson/yokoze-contours.geojson      地図用（20m 間隔, elev 属性付き）
  public/geojson/yokoze-boundary.geojson      町域ポリゴン
  src/data/terrain-meta.json                  範囲・標高の実測統計（Hero の注釈に使用）
  scripts/out/compare-intervals.svg           10m / 20m / 50m の比較用（リポジトリ外推奨）
"""
from __future__ import annotations

import argparse
import io
import json
import math
import os
import sys
import time
import ssl
import urllib.request

import certifi
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
from shapely.geometry import LineString, MultiLineString, Polygon, shape, mapping
from shapely.ops import unary_union, transform
from skimage import measure

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "scripts" / ".cache" / "dem10b"
ZOOM = 14
TILE = 256
TILE_URL = "https://cyberjapandata.gsi.go.jp/xyz/dem_png/{z}/{x}/{y}.png"
TOWN_CODE = "11361"  # 横瀬町 (N03_007)

# 対象範囲: 町域 (139.0868–139.1786E, 35.9272–36.0089N) に周辺の稜線が収まる余白を加えた矩形
BBOX = (139.060, 35.915, 139.200, 36.020)  # west, south, east, north


def lonlat_to_px(lon: float, lat: float, z: int = ZOOM) -> tuple[float, float]:
    n = TILE * 2**z
    x = (lon + 180.0) / 360.0 * n
    s = math.sin(math.radians(lat))
    y = (0.5 - math.log((1 + s) / (1 - s)) / (4 * math.pi)) * n
    return x, y


def px_to_lonlat(x: float, y: float, z: int = ZOOM) -> tuple[float, float]:
    n = TILE * 2**z
    lon = x / n * 360.0 - 180.0
    lat = math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y / n))))
    return lon, lat


def fetch_tile(x: int, y: int) -> np.ndarray:
    CACHE.mkdir(parents=True, exist_ok=True)
    f = CACHE / f"{ZOOM}_{x}_{y}.png"
    if not f.exists():
        url = TILE_URL.format(z=ZOOM, x=x, y=y)
        req = urllib.request.Request(url, headers={"User-Agent": "yokozebu-contour-generator"})
        for attempt in range(5):
            try:
                with urllib.request.urlopen(req, timeout=30, context=ssl.create_default_context(cafile=certifi.where())) as r:
                    f.write_bytes(r.read())
                break
            except Exception as e:  # 一時的な切断に備えて再試行
                if attempt == 4:
                    raise
                print(f"retry {x},{y}: {e}")
                time.sleep(1.5 * (attempt + 1))
        time.sleep(0.15)  # サーバー負荷への配慮
    rgb = np.asarray(Image.open(f).convert("RGB"), dtype=np.int64)
    v = rgb[..., 0] * 65536 + rgb[..., 1] * 256 + rgb[..., 2]
    h = np.where(v < 2**23, v * 0.01, (v - 2**24) * 0.01).astype(np.float64)
    h[v == 2**23] = np.nan  # 無効値
    return h


def build_dem():
    x0, y0 = lonlat_to_px(BBOX[0], BBOX[3])
    x1, y1 = lonlat_to_px(BBOX[2], BBOX[1])
    tx0, ty0, tx1, ty1 = int(x0 // TILE), int(y0 // TILE), int(x1 // TILE), int(y1 // TILE)
    rows = []
    for ty in range(ty0, ty1 + 1):
        rows.append(np.hstack([fetch_tile(tx, ty) for tx in range(tx0, tx1 + 1)]))
    mosaic = np.vstack(rows)
    ox, oy = tx0 * TILE, ty0 * TILE
    c0, r0 = int(x0 - ox), int(y0 - oy)
    c1, r1 = int(math.ceil(x1 - ox)), int(math.ceil(y1 - oy))
    dem = mosaic[r0:r1, c0:c1]
    return dem, (ox + c0, oy + r0)


def load_boundary(n03: Path):
    d = json.loads(n03.read_text(encoding="utf-8"))
    geoms = [shape(f["geometry"]) for f in d["features"] if f["properties"].get("N03_007") == TOWN_CODE]
    if not geoms:
        sys.exit("横瀬町 (11361) が N03 データに見つかりません")
    return unary_union(geoms)


def contours(dem: np.ndarray, interval: int, sigma: float, tol: float = 0.6):
    filled = np.where(np.isnan(dem), np.nanmin(dem), dem)
    sm = gaussian_filter(filled, sigma=sigma) if sigma > 0 else filled
    lo = math.ceil(np.nanmin(sm) / interval) * interval
    hi = math.floor(np.nanmax(sm) / interval) * interval
    out = {}
    for level in range(int(lo), int(hi) + 1, interval):
        lines = []
        for c in measure.find_contours(sm, level):
            if len(c) < 6:
                continue
            ls = LineString([(p[1], p[0]) for p in c])  # (col,row) -> (x,y)
            if ls.length < 8:
                continue
            ls = ls.simplify(tol, preserve_topology=False)
            if ls.length > 0:
                lines.append(ls)
        if lines:
            out[level] = lines
    return out


def path_d(ls: LineString, ox: float, oy: float, scale: float, smooth: bool = False) -> str:
    pts = [((x) * scale, (y) * scale) for x, y in ls.coords]
    if not smooth or len(pts) < 3:
        return "M" + "L".join(f"{round(x)} {round(y)}" for x, y in pts)
    # 頂点を制御点とし、隣接点の中点を通る二次ベジェで描く（データ点数を増やさずに折れ線のギザギザを抑える）
    f = lambda v: f"{v:.0f}" if abs(v - round(v)) < 0.25 else f"{v:.1f}"
    d = [f"M{f(pts[0][0])} {f(pts[0][1])}"]
    for i in range(1, len(pts) - 1):
        (x1, y1), (x2, y2) = pts[i], pts[i + 1]
        d.append(f"Q{f(x1)} {f(y1)} {f((x1 + x2) / 2)} {f((y1 + y2) / 2)}")
    d.append(f"L{f(pts[-1][0])} {f(pts[-1][1])}")
    return "".join(d)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--n03", required=True, type=Path, help="N03 埼玉県 GeoJSON")
    ap.add_argument("--svg-interval", type=int, default=50)
    ap.add_argument("--geo-interval", type=int, default=20)
    args = ap.parse_args()

    dem, (ox, oy) = build_dem()
    h, w = dem.shape
    print(f"DEM {w}x{h}px  elev {np.nanmin(dem):.1f}–{np.nanmax(dem):.1f} m  NaN={np.isnan(dem).sum()}")

    town = load_boundary(args.n03)
    # 町域をピクセル空間へ
    to_px = lambda lon, lat, z=None: tuple(np.array([lonlat_to_px(a, b) for a, b in zip(np.atleast_1d(lon), np.atleast_1d(lat))]).T - np.array([[ox], [oy]]))
    town_px = transform(lambda xs, ys, zs=None: to_px(xs, ys), town)

    # 町域内の標高統計（Hero 注釈用の実データ）
    from shapely import contains_xy
    yy, xx = np.mgrid[0:h, 0:w]
    inside = contains_xy(town_px, xx + 0.5, yy + 0.5)
    town_dem = np.where(inside, dem, np.nan)
    imax = np.nanargmax(town_dem)
    imin = np.nanargmin(town_dem)
    rmax, cmax = divmod(int(imax), w)
    rmin, cmin = divmod(int(imin), w)
    lon_max, lat_max = px_to_lonlat(ox + cmax + 0.5, oy + rmax + 0.5)
    lon_min, lat_min = px_to_lonlat(ox + cmin + 0.5, oy + rmin + 0.5)
    c = town.centroid
    k = 111.32 * math.cos(math.radians(c.y))
    area_km2 = transform(lambda xs, ys, zs=None: (np.asarray(xs) * k, np.asarray(ys) * 110.574), town).area

    # 間隔の比較
    stats = {}
    for iv in (10, 20, 50):
        cs = contours(dem, iv, sigma=1.2)
        stats[iv] = (len(cs), sum(len(v) for v in cs.values()), sum(sum(len(l.coords) for l in v) for v in cs.values()))
        print(f"interval {iv:>3}m: levels={stats[iv][0]} lines={stats[iv][1]} vertices={stats[iv][2]}")

    # ---------- SVG ----------
    sv = contours(dem, args.svg_interval, sigma=2.4, tol=1.4)
    scale = 1.0
    out_svg = ROOT / "public" / "terrain" / "yokoze-contours.svg"
    out_svg.parent.mkdir(parents=True, exist_ok=True)
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" '
        f'data-source="GSI DEM10B" data-interval="{args.svg_interval}" aria-hidden="true">',
        f"<!-- 出典: 国土地理院 標高タイル(DEM10B)を加工して作成 / 町域: 国土数値情報(行政区域データ)を加工して作成 -->",
        "<g class=\"lines\" fill=\"none\" stroke=\"#81988C\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\">",
    ]
    for level in sorted(sv):
        major = level % 250 == 0
        d = "".join(path_d(l, 0, 0, scale, smooth=True) for l in sv[level])
        parts.append(f'<path class="c{" m" if major else ""}" data-e="{level}" d="{d}"/>')
    parts.append("</g>")
    bd = []
    geoms = town_px.geoms if hasattr(town_px, "geoms") else [town_px]
    for g in geoms:
        ring = g.exterior.simplify(0.8)
        bd.append("M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in ring.coords) + "Z")
    parts.append(f'<path class="boundary" fill="none" stroke="#BCAB53" stroke-width="1.2" stroke-dasharray="2 5" d="{"".join(bd)}"/>')
    parts.append("</svg>")
    out_svg.write_text("\n".join(parts), encoding="utf-8")
    print("wrote", out_svg, f"{out_svg.stat().st_size/1024:.0f} KB")

    # ---------- GeoJSON ----------
    gv = contours(dem, args.geo_interval, sigma=1.4, tol=1.0)
    feats = []
    for level in sorted(gv):
        lines = []
        for l in gv[level]:
            coords = [px_to_lonlat(ox + x, oy + y) for x, y in l.coords]
            lines.append([[round(a, 5), round(b, 5)] for a, b in coords])
        feats.append({
            "type": "Feature",
            "properties": {"elev": level, "major": level % 100 == 0},
            "geometry": {"type": "MultiLineString", "coordinates": lines},
        })
    gj_dir = ROOT / "public" / "geojson"
    gj_dir.mkdir(parents=True, exist_ok=True)
    (gj_dir / "yokoze-contours.geojson").write_text(
        json.dumps({"type": "FeatureCollection", "features": feats}, separators=(",", ":")), encoding="utf-8")
    tb = town.simplify(0.00005)
    (gj_dir / "yokoze-boundary.geojson").write_text(json.dumps({
        "type": "FeatureCollection",
        "features": [{"type": "Feature", "properties": {"name": "横瀬町", "code": TOWN_CODE},
                      "geometry": json.loads(json.dumps(mapping(tb), default=list))}]
    }, separators=(",", ":"), default=list), encoding="utf-8")

    # ---------- 比較用 SVG（10/20/50m） ----------
    cmp_dir = ROOT / "scripts" / "out"
    cmp_dir.mkdir(parents=True, exist_ok=True)
    panels = []
    for i, iv in enumerate((10, 20, 50)):
        cs = contours(dem, iv, sigma=1.2)
        ds = "".join(path_d(l, 0, 0, 1) for v in cs.values() for l in v)
        panels.append(f'<g transform="translate({i*(w+40)},40)"><text y="-12" font-family="monospace" font-size="24">{iv} m</text>'
                      f'<rect width="{w}" height="{h}" fill="#111B18"/><path d="{ds}" fill="none" stroke="#81988C" stroke-width="0.7"/></g>')
    (cmp_dir / "compare-intervals.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {3*(w+40)} {h+60}">' + "".join(panels) + "</svg>", encoding="utf-8")

    # ---------- メタ情報 ----------
    meta = {
        "generatedAt": time.strftime("%Y-%m-%d"),
        "source": {
            "dem": "国土地理院 標高タイル DEM10B (zoom 14)",
            "demUrl": "https://maps.gsi.go.jp/development/ichiran.html#dem",
            "boundary": "国土数値情報 行政区域データ N03 (2025-01-01) 埼玉県",
            "boundaryUrl": "https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N03-2025.html",
        },
        "crs": {"svg": "Web Mercator pixel @ z14 (EPSG:3857 grid), origin translated", "geojson": "EPSG:4326"},
        "bbox": {"west": BBOX[0], "south": BBOX[1], "east": BBOX[2], "north": BBOX[3]},
        "svgOriginPx": [ox, oy], "zoom": ZOOM, "size": [w, h],
        "svgInterval": args.svg_interval, "geoInterval": args.geo_interval,
        "town": {
            "bounds": [round(v, 4) for v in town.bounds],
            "centroid": [round(c.x, 4), round(c.y, 4)],
            "maxElev": round(float(np.nanmax(town_dem)), 1),
            "maxAt": [round(lon_max, 4), round(lat_max, 4)],
            "minElev": round(float(np.nanmin(town_dem)), 1),
            "minAt": [round(lon_min, 4), round(lat_min, 4)],
            "relief": round(float(np.nanmax(town_dem) - np.nanmin(town_dem)), 1),
            "areaKm2": round(float(area_km2), 1),
        },
        "intervalComparison": {str(k): {"levels": v[0], "lines": v[1], "vertices": v[2]} for k, v in stats.items()},
        "note": "標高値は DEM10B (10m メッシュ) のセル値であり、測量成果としての山頂標高とは一致しない場合がある。",
    }
    (ROOT / "src" / "data").mkdir(parents=True, exist_ok=True)
    (ROOT / "src" / "data" / "terrain-meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(meta["town"], ensure_ascii=False))


if __name__ == "__main__":
    main()
