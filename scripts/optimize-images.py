#!/usr/bin/env python3
"""
提供写真をウェブ用に最適化する。

- 元写真（assets-original/）はリポジトリの外、かつ公開ディレクトリ（public/）の外に置く
- 公開条件（scripts/image-policy.mjs と同じ条件）を満たす写真だけ、配信用ファイルを生成する
- 生成先は media/landscapes/（public/ ではない）。ビルド時に src/integrations/approved-photos.mjs が
  公開条件を満たす写真だけを dist/ にコピーする
- EXIF の向きを反映してから、EXIF / GPS を含むすべてのメタデータを除去
- 幅基準で複数サイズの WebP を生成し、src/data/images.json に幅・高さ・生成サイズを書き戻す

使い方
  .venv/bin/python scripts/optimize-images.py --src ../assets-original

既存の配信ファイルは削除しない。公開条件を外れた写真のファイルが media/ に残っていても、
台帳で公開条件を満たさない限り配信されない（scripts/verify-images.mjs で検証）。
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "media" / "landscapes"
LEDGER = ROOT / "src" / "data" / "images.json"
WIDTHS = (320, 560, 800, 1200, 1800)
QUALITY = 74
THIRD_PARTY_OK = ("visual-check-no-issue", "cleared")


def publication_issues(item: dict) -> list[str]:
    """scripts/image-policy.mjs の publicationIssues() と同じ条件。変更するときは両方を直す。"""
    issues = []
    if (item.get("webPublication") or {}).get("status") != "granted":
        issues.append("掲載許可が granted ではない")
    if item.get("containsPeople") is not False:
        issues.append("人物が写っている、または未確認")
    if (item.get("thirdParty") or {}).get("status") not in THIRD_PARTY_OK:
        issues.append("第三者の写り込み確認が未完了")
    return issues


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", type=Path, required=True, help="元写真のディレクトリ (assets-original)")
    args = ap.parse_args()

    ledger = json.loads(LEDGER.read_text(encoding="utf-8"))
    OUT.mkdir(parents=True, exist_ok=True)
    for item in ledger:
        issues = publication_issues(item)
        if issues:
            print(f"{item['id']:<14} skip（公開条件を満たさない: {' / '.join(issues)}）")
            continue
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
