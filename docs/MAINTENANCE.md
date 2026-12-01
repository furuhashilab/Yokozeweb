# 更新マニュアル（後輩向け）

サイトの文章・活動・記事・地点・写真は、ほとんどが `src/content/` と `src/data/` のファイルを編集するだけで更新できます。デザインのコードを触る必要はありません。

## 0. 準備（最初の 1 回）

```bash
# Node.js 22 系を入れる（nvm を使う場合）
nvm install && nvm use      # .nvmrc の "22" を読む
npm ci
npm run dev                 # http://localhost:4321/ で確認しながら編集できる
```

編集が終わったら必ず `npm test`（型チェック → ビルド → リンクチェック）を通してから Pull Request を出してください。

## 1. Medium の新しい記事を載せる

1. 記事を開き、**誰が主催した活動か**を確認する（横瀬部の自主活動／インターンなどの共同活動／授業・研究）。授業・研究・他部門の記事は載せない（[CONTENT_POLICY.md](CONTENT_POLICY.md)）。
2. `src/content/stories/` に英数字のファイル名で `.md` を作る（ファイル名が URL になる）。

```markdown
---
title: "記事タイトル（Medium と完全に同じ）"
publishedAt: 2026-12-01          # 記事ページに表示される公開日
fiscalYear: 2026
summary: 1〜2文の要約。本文をコピーせず、自分の言葉で書く。
sourceUrl: https://medium.com/furuhashilab/...
categories: [週報]
activityType: official            # official / collaborative / related
subject: 横瀬部の自主活動          # 一覧に表示される「活動の主体」
relatedActivities: [engawa-internship]   # 関係する Activity のファイル名（拡張子なし）
verificationStatus: pending       # 出典を確認したら verified
draft: true                       # 公開してよければ false
---
```

3. `verificationStatus: verified` と `draft: false` の**両方**にしたときだけ公開されます。
4. 人物の写真を記事から転載しないでください。

## 2. 活動（Activity）を追加・更新する

- 1 つのプロジェクト＝ 1 ファイル（`src/content/activities/*.md`）。分野（農業など）ごとにファイルを分けない。
- 年度ごとの記録は `records`、プロジェクト内の取り組みは `initiatives`、成果物は `outputs` に追記します。
- 記事との関連は Story 側の `relatedActivities` に書きます（Activity 側には書かない）。
- 既存の `engawa-internship.md` を見本にしてください。

| 項目 | 書き方 |
|---|---|
| `tags` | `agriculture` / `community` / `creative` / `fieldwork` から選ぶ（複数可） |
| `featured: true` | トップページに大きく出す |
| `order` | 一覧の並び順（小さいほど先） |
| `locations` / `images` / `cover` | `src/data/` の ID を書く |

わからない項目は**空欄のまま**にしてください。推測で日付や人数を書かないこと。

## 3. 地図に地点を追加する

`src/data/locations.json` に追記します。

```json
{
  "id": "unique-id",
  "name": "地点名",
  "kind": "activity-site",
  "activityNote": "そこで何をしたか（1文）",
  "latitude": 35.0,
  "longitude": 139.0,
  "sourceUrl": "https://www.openstreetmap.org/node/...",
  "coordinateSource": "座標をどこから取ったか",
  "evidenceUrl": "その場所で活動したことがわかる記事の URL",
  "verificationStatus": "pending"
}
```

- **施設の住所と、実際に活動した場所を混同しない**。「〇〇の施設を見学した」なら施設の位置でよいが、「〇〇が管理する田んぼで作業した」なら田んぼの位置が必要。
- 場所がわからない活動は地点を登録しない（Activity には載せられる）。
- 地点は Activity か取り組み（`initiatives[].locations`）から参照されたときだけ地図に出ます。

## 4. 写真を追加する

1. 人物・車のナンバー・表札などが写っていないか確認する。
2. 元写真を `assets-original/`（リポジトリの外）に置く。**`public/` には絶対に置かない**（置くと公開条件に関係なく配信され、検証で CI が失敗する）。
3. `src/data/images.json` に項目を追加する。権利情報は**項目ごとに分けて**書く：

| 項目 | 書き方 |
|---|---|
| `webPublication.status` | このサイトへの掲載許可。`granted` / `pending` / `revoked`。**granted のときだけ公開される** |
| `webPublication.basis` / `confirmedAt` | 誰から・どの連絡で許可を得たか、確認した日 |
| `photographer` / `copyrightHolder` | 撮影者・著作権者。わからなければ `null` のまま（推測で埋めない）。確認できたら `rightsHolderStatus: confirmed` |
| `thirdParty.status` | 人物以外の写り込み（ナンバー、表札、私有地、他人の著作物など）。`unchecked` / `needs-review` は公開されない。目視で問題なし＝`visual-check-no-issue`、権利者の確認まで済み＝`cleared` |
| `containsPeople` | 人物が写っていれば `true`（公開されない） |
| `redistributionLicense` | 再配布ライセンス。決まっていなければ `none`。掲載許可とは別物 |

4. 実行：

```bash
python3 -m venv .venv && .venv/bin/pip install -r scripts/requirements.txt   # 初回のみ
npm run images          # 公開条件を満たす写真だけ WebP を 5 サイズ生成（media/landscapes/）、EXIF/GPS を削除、台帳を更新
npm test                # ビルド後に verify:images が成果物と台帳を照合する
```

**写真を非公開にするとき**は、`webPublication.status` を `revoked`、または `thirdParty.status` を `needs-review` にしてビルドするだけです。`media/` のファイルは消さなくても配信されません。ただし、すでにデプロイ済みのサイトや Git の履歴からは消えないので、必要なら別途対応してください（CONTENT_TODO A1c）。

## 5. 等高線を作り直す（通常は不要）

```bash
# 国土数値情報 N03（埼玉県）の GeoJSON を data-src/ に置く
#   https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N03-2025.html
npm run contours        # 地理院タイルを取得（scripts/.cache にキャッシュ）して SVG / GeoJSON を出力
npm run og              # OGP 画像を作り直す
```

間隔を変えるときは `--svg-interval` / `--geo-interval` を指定します。`scripts/out/compare-intervals.svg` に 10/20/50 m の比較図が出ます。

## 6. 公開（GitHub Pages）

1. GitHub のリポジトリ設定で Pages のソースを「GitHub Actions」にする
2. `main` への push と Pull Request では、`.github/workflows/deploy.yml` が型チェック・ビルド・リンクチェック・依存パッケージ監査だけを行う
3. 公開（デプロイ）は、GitHub の Actions 画面で「Build and deploy」を選び「Run workflow」を押したときだけ行われる（公開が承認されるまでの設定）
4. 正式公開のときに `PUBLIC_ALLOW_INDEX` を `'true'` にし、必要なら push 時の自動デプロイに切り替える

## 7. AI エージェント（Muse など）で更新を自動化する場合

想定している流れ：

1. Medium の新着記事を取得（RSS `https://medium.com/feed/furuhashilab` は最新 10 件のみ）
2. 横瀬部に関係する記事を抽出（タイトルの「横瀬部」「YOKOZE部」、本文の「横瀬」など）
3. 活動主体を分類（自主活動／共同活動／関連活動／対象外）
4. 1 の形式で Story の `.md` を生成（**必ず `draft: true` / `verificationStatus: pending`**）
5. Pull Request を作成
6. **人が**記事を読んで、分類・要約・日付を確認し、`verified` / `draft: false` に変更
7. マージ → 自動デプロイ

AI が作った案を、人の確認なしにマージしないでください。

## 8. よくあるエラー

| 症状 | 原因と対処 |
|---|---|
| `InvalidContentEntryDataError` | frontmatter の書式違い。日付は `2026-12-01`、配列は `[a, b]`、URL は `https://` から |
| `reference ... does not exist` | `relatedActivities` や `images` の ID の打ち間違い |
| 公開されない | `draft: false` と `verificationStatus: verified` の両方が必要 |
| 画像が出ない | `npm run images` を実行していない、または `containsPeople: true` |
| サブディレクトリで画像が 404 | リンクを直書きしている。`url('/path')` を使う |
