# 横瀬部 ウェブサイト（YOKOZE FIELD）

青山学院大学 古橋研究室「横瀬部」のウェブサイトの MVP プロトタイプです。
横瀬町の**実際の等高線**（国土地理院 DEM10B から生成）をサイトの顔にしています。

> **状態**：ローカルでレビューできるプロトタイプです。GitHub への push と公開デプロイはまだしていません。
> 公開前に解決が必要なことは [docs/CONTENT_TODO.md](docs/CONTENT_TODO.md) にまとめています。

## 動かし方

| 必要なもの | バージョン |
|---|---|
| Node.js | **22 系**（`>=22.12.0 <23`。`.nvmrc`・`package.json` の engines・CI で統一） |
| npm | Node 22 に付属のもの |
| Python（データ生成をやり直すときだけ） | 3.11 以上 |

```bash
npm ci            # 依存パッケージのインストール
npm run dev       # 開発サーバー http://localhost:4321/
npm run build     # dist/ に静的サイトを出力
npm run preview   # dist/ をローカルで確認
npm test          # 型チェック → ビルド → 内部リンクチェック
```

ポート 4321 が使用中のときは、Astro が自動で別のポート（4322 など）を使います。

### GitHub Pages（プロジェクトサイト）向けのビルド

```bash
SITE_URL=https://<user>.github.io BASE_PATH=/<repo> npm run build
BASE_PATH=/<repo> npm run linkcheck
```

画像・リンク・地図データはすべて `src/lib/url.ts` の `url()` を通しているので、サブディレクトリ配下でも壊れません。
CI の設定は `.github/workflows/deploy.yml` にあります（未実行）。

### 検索エンジンへの登録

公開前は `noindex` と `robots.txt` の `Disallow: /` で登録を止めています。正式公開時に、環境変数で `PUBLIC_ALLOW_INDEX=true` を設定してください。

## 技術構成

- Astro 7.3（静的サイト生成・Content Collections・ClientRouter によるページ遷移）
- TypeScript（strict）／ Tailwind CSS 4（デザイントークン）
- GSAP + ScrollTrigger（スクロール演出。使うページでだけ読み込む）
- MapLibre GL JS 6（Field Map。画面に近づいてから読み込む）
- Python（等高線生成・画像最適化）
- Lenis と Three.js は使っていません（スクロールを乗っ取らない方針のため、また 3D 地形は MVP の効果に見合わないため）。

> **Astro のバージョンについて**：最新の Astro 7.4 系は Node.js 22.23.4 以上が必要ですが、開発機の Node.js が 22.19 だったため 7.3.8 に固定しています。
> 7.3 系には `npm audit` で中程度の脆弱性が 2 件あります（このサイトでは影響がない内容です。[docs/REVIEW.md](docs/REVIEW.md) 参照）。
> Node.js を 22.23.4 以上に上げてから `astro@^7.4.13` に更新してください。

## ディレクトリ

```text
public/
  terrain/yokoze-contours.svg     等高線（50 m 間隔）。Hero・背景・図版で使う
  geojson/                        地図用の等高線（20 m 間隔）と町域
  images/landscapes/              最適化済みの写真（WebP、メタデータ削除済み）
  og.png                          OGP 画像
src/
  content/activities/*.md         活動（親データ）
  content/stories/*.md            Medium 記事の台帳
  data/locations.json             活動地点
  data/images.json                画像台帳
  data/terrain-meta.json          等高線の生成条件・標高統計（自動生成）
  data/site.ts                    ナビゲーションと確認済み外部リンク
  components/ layouts/ pages/ scripts/ styles/ lib/
scripts/
  generate-contours.py            等高線の生成
  optimize-images.py              写真の最適化
  generate-og.mjs                 OGP 画像の生成
  check-links.mjs                 内部リンクチェック
docs/                             設計・運用ドキュメント
```

## ドキュメント

| ファイル | 内容 |
|---|---|
| [docs/DESIGN.md](docs/DESIGN.md) | デザイン仕様（コンセプト、トークン、参考サイトから取り入れたこと） |
| [docs/CONTENT_POLICY.md](docs/CONTENT_POLICY.md) | 何を載せて、何を載せないか |
| [docs/SOURCES.md](docs/SOURCES.md) | 出典付きのコンテンツ台帳・データ出典 |
| [docs/CONTENT_TODO.md](docs/CONTENT_TODO.md) | 未確認事項・公開前に必要な作業 |
| [docs/MAINTENANCE.md](docs/MAINTENANCE.md) | 後輩向けの更新手順 |
| [docs/REVIEW.md](docs/REVIEW.md) | テスト・レビュー結果 |
| docs/screenshots/ | PC（1440px）・スマートフォン（390px）のスクリーンショット |

## ライセンス

- **ソースコード**：未定（研究室で決めてください）。
- **写真**：横瀬部の提供写真。ウェブサイトでの使用のみ。**ソースコードのライセンスは写真には適用されません。**再配布・CC BY 等のライセンスは未確定です。
- **等高線・町域データ**：国土地理院・国土数値情報を加工して作成（各出典の利用規約に従い出典を表示）。
