# テスト・レビュー結果

実施日：2026-11-30〜12-01　／　環境：macOS、Node.js 22.19.0、Google Chrome（Playwright 1.56 で操作）、ローカルの `astro preview`

**数値はすべてローカルでのラボ計測です。** 実ユーザー環境の Core Web Vitals（フィールドデータ）は公開後でないと測れず、未計測です。

## 1. ビルド・静的チェック

| 項目 | 結果 |
|---|---|
| `astro check` | 0 errors / 0 warnings / 0 hints（38 ファイル） |
| `tsc --noEmit` | エラーなし |
| `astro build` | 成功。14 ページ（下書き・保留中のコンテンツはページ生成されないことを確認） |
| 内部リンクチェック（`npm run linkcheck`） | 411 件すべて解決（ルート公開・`BASE_PATH=/yokozebu-website` の両方） |
| `npm audit --omit=dev` | 中程度 1 件（astro ≤7.4.6）。下記「セキュリティ」参照 |

## 2. 操作テスト（Playwright、20 項目すべて PASS、コンソールエラーなし）

- スキップリンクが最初のフォーカス対象
- メニュー：キーボードで開く／`aria-expanded`／メニュー内へのフォーカス移動／背景の `inert`／フォーカストラップ／Esc で閉じる／メニューボタンへのフォーカス復帰
- 標高計：ページ最上部 204.8 → 最下部 1301.3、Hero の等高線ハイライト
- ページ遷移（ClientRouter）：Home → Map で地図が初期化／ピン 3 件／一覧から選択で詳細表示／分類フィルタで 1 件／戻ると Hero が再初期化され、地図インスタンスが破棄される
- `/map/?place=ekimae-shokudo` で地点が選択済みになる
- `prefers-reduced-motion: reduce`：非表示のまま残る要素 0
- JavaScript 無効：全要素が表示され、地点一覧（3 件）が読める
- 存在しない URL で 404 ページ（ステータス 404）

## 3. GitHub Pages 互換性

`BASE_PATH=/yokozebu-website` でビルドし、`/yokozebu-website/` 配下に置いた静的サーバー（GitHub Pages と同じ構成）で 6 ページを巡回：ベース配下の HTTP 4xx/5xx は 0 件、ページエラー 0 件、地図（ピン 3 件）と Hero の等高線（22 本）が動作。

## 4. Lighthouse 12（ラボ計測）

モバイル（Lighthouse 既定の低速 4G・CPU 4 倍減速の模擬）：

| ページ | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Home | 95 | 100 | 100 | 69 | 2.9 s | 0.001 | 0 ms |
| Field Map | 96 | 96 | 100 | 66 | 2.6 s | 0 | 80 ms |
| ENgaWAインターン | 96 | 100 | 100 | 69 | 2.7 s | 0 | 0 ms |
| About | 97 | 100 | 100 | 69 | 2.5 s | 0 | 0 ms |
| Stories | 99 | 100 | 100 | 66 | 2.1 s | 0 | 0 ms |

デスクトップ（Home）：Performance 100 / Accessibility 100 / Best Practices 100 / SEO 69、LCP 0.7 s、CLS 0.001

Home 以外の行は、Hero 写真の優先度変更と画像サイズの追加（Home の LCP 改善）の**前**に測った値です。その後の変更は Home の Hero と画像の srcset だけです。

**目標との比較**

| 目標 | 結果 |
|---|---|
| Performance 90 以上 | 達成（ラボ） |
| Accessibility 95 以上 | 達成。Field Map は 96（地図上のピン同士が近く「タップ領域」の監査に引っかかる。同じ操作は一覧のボタン（44px）でできる） |
| Best Practices 95 以上 | 達成 |
| SEO 90 以上 | **未達（66–69）。原因は `noindex` だけ**（公開前のため意図的）。`PUBLIC_ALLOW_INDEX=true` で解除すれば、残りの SEO 監査はすべて合格している |
| LCP 2.5 s 以内 | モバイル模擬では Home 2.9 s、ENgaWA 2.7 s、Map 2.6 s で**わずかに未達**。デスクトップ 0.7 s、ローカル実測（スロットリングなし）は 0.2–0.7 s |
| CLS 0.1 以下 | 達成（全ページ 0.002 以下） |
| INP 200 ms 以下 | ラボでは測れない（TBT は 0–80 ms）。公開後にフィールドデータで確認が必要 |

### 改善の経緯

最初の計測で Home の LCP（モバイル模擬）は 7.9 秒でした。原因と対策は次のとおりです。

1. Noto Sans JP の Web フォントが 100 以上の分割ファイルになり、`@font-face` 定義だけで HTML が 180KB を超えていた → 日本語は OS 標準のゴシック体へ（DESIGN.md に判断を記録）
2. 地図用の MapLibre の CSS が、地図のない位置でも描画を止めるリソースとして読み込まれていた → 地図を開くときだけ `<link>` で読み込む
3. 小さな CSS ファイルが 4 本、描画を止めていた → HTML に埋め込み（`inlineStylesheets: 'always'`）
4. Hero 写真の読み込み優先度を上げ、320px 幅の画像を追加

## 5. アクセシビリティ（目視・手動の確認）

| 項目 | 状態 |
|---|---|
| 見出し構造 | 各ページ h1 は 1 つ。英字の巨大見出しは装飾として `aria-hidden`、日本語の見出しを h1/h2 にしている |
| キーボード操作 | すべてのリンク・ボタン・フィルタ・地図の地点（一覧）に Tab で到達可能 |
| フォーカスの可視化 | 2px の金（dark 面）／深緑（paper 面）のアウトライン |
| コントラスト | 本文・補助テキストとも AA 以上（DESIGN.md のトークン参照）。Lighthouse のコントラスト監査は合格 |
| alt | 写真は内容を具体的に記述。装飾の等高線 SVG は `aria-hidden`。町域図は `role="img"` と説明文 |
| 地図の代替 | 地図の横（モバイルでは下）に同じ地点の一覧と詳細。JS 無効でも一覧は読める |
| モーション軽減 | 対応済み（テスト済み） |
| タップ領域 | ボタン・フィルタは最小 44px。地図上のピンは 32px（一覧で代替） |

## 6. セキュリティ・プライバシー

- API キー・認証情報はなし。外部トラッキングなし
- 写真の EXIF・GPS は削除済み（出力した WebP のメタデータが空であることを確認）
- 個人名（記事の著者名を含む）は載せていない。人物の写る写真は使っていない
- 外部への通信：地理院タイル（地図ページと地図プレビューのみ）。Google Fonts などは使わず、フォントは自前で配信
- `npm audit`：astro 7.3.8 に中程度の脆弱性 2 件（GHSA-mh32-jxcr-mh9f：動的タグ名の属性インジェクション／GHSA-r3h5-4585-7x3w：@astrojs/node の画像エンドポイント）。このサイトは静的出力で @astrojs/node を使っておらず、動的タグ名（`StoryList` の `h2`/`h3`）はコード内の固定値なので、悪用される経路はない。Node.js を上げたうえで Astro 7.4.13 以上に更新すること（CONTENT_TODO A6）
- 地図タイルの利用条件：地理院タイルは出典表示で利用可（地図内とフッターに表示）。OpenStreetMap 由来の座標は ODbL として表示

## 7. 画面確認

`docs/screenshots/` に PC（1440×900）とスマートフォン（390×844）の全ページのスクリーンショットがあります（`pc-*.png` / `sp-*.png`、ファーストビューは `firstview-*.png`）。全ページで横スクロールが出ないことを確認しています。

## 8. 確認できていないこと

- Safari・Firefox・実機（iOS / Android）での表示。確認したのは Chrome だけ
- Windows の日本語表示（游ゴシックになる）の見た目
- スクリーンリーダー（VoiceOver / NVDA）での読み上げ
- 実ユーザー環境の Core Web Vitals（LCP / INP / CLS）
- GitHub Actions のワークフローの実行（push していないため）
