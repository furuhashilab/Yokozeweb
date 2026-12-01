#!/usr/bin/env python3
"""
提供写真をウェブ用に最適化する。

- EXIF の向きを反映してから、EXIF / GPS を含むすべてのメタデータを除去
- 長辺ではなく「幅」基準で複数サイズの WebP を生成（レスポンシブ画像用）
- src/data/images.json（画像台帳）に幅・高さ・生成サイズを書き戻す

使い方
  .venv/bin/python scripts/optimize-images.py --src ../assets-original

対象写真は src/data/images.json の `original` に列挙されたものだけ。
人物が写っている写真は台帳に登録しない（掲載許可が確認できるまで）。
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "images" / "landscapes"
LEDGER = ROOT / "src" / "data" / "images.json"
WIDTHS = (320, 560, 800, 1200, 1800)
QUALITY = 74


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", type=Path, required=True, help="元写真のディレクトリ (assets-original)")
    args = ap.parse_args()

    ledger = json.loads(LEDGER.read_text(encoding="utf-8"))
    OUT.mkdir(parents=True, exist_ok=True)
    for item in ledger:
        src = args.src / item["original"]
        im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
        # 新しい Image にピクセルだけをコピーして、メタデータを確実に落とす
        clean = Image.new("RGB", im.size)
        clean.paste(im)
        w, h = clean.size
        sizes = []
        for tw in WIDTHS:
            if tw > w:
                continue
            th = round(h * tw / w)
            out = OUT / f"{item['id']}-{tw}.webp"
            clean.resize((tw, th), Image.LANCZOS).save(out, "WEBP", quality=QUALITY, method=6)
            sizes.append(tw)
        item["width"], item["height"] = w, h
        item["sizes"] = sizes
        item["path"] = f"images/landscapes/{item['id']}"
        print(f"{item['id']:<14} {w}x{h} -> {sizes}")
    LEDGER.write_text(json.dumps(ledger, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
