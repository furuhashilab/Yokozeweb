# 出典とコンテンツ台帳

調査日：2026-11-30（Medium 記事、外部リンク、OpenStreetMap、標高データ）

## 1. Medium 記事（古橋研究室 publication）

調査方法：`https://medium.com/furuhashilab/all?year=2026` を Playwright（ヘッドレスブラウザ）で最後までスクロールし、2026 年に掲載された全 234 本の本文をキーワード（横瀬、寺坂、棚田、田植、稲刈、芦ヶ久保、バンダナ、ENgaWA、インターン、武甲、秩父、Yokoze）で検索。公開日はページの `datePublished`（UTC）。2025 年以前はタイトルだけで絞り込んでいるため、本文にだけ横瀬が出てくる古い記事は漏れている可能性がある。
※ medium.com は curl などの自動取得を 403 で拒否するため、通常のブラウザで確認する必要がある。

著者名は個人情報への配慮からこの台帳とサイトには載せていない。

### 公開中（6本）

| 公開日 | タイトル | 活動主体 | 関連 Activity | ファイル |
|---|---|---|---|---|
| 2026-04-20 | [横瀬部始動！【横瀬部　週報】](https://medium.com/furuhashilab/横瀬部始動-横瀬部-週報-8a1d094feb02) | 横瀬部の自主活動 | — | stories/yokozebu-launch.md |
| 2026-05-11 | [横瀬横瀬言ってるけど実際横瀬って一体何？【横瀬部週報】](https://medium.com/furuhashilab/横瀬横瀬言ってるけど実際横瀬って一体何-ba5bc1fb4b87) | 横瀬部の自主活動 | — | stories/what-is-yokoze.md |
| 2026-06-02 | [【YOKOZE部週報】横瀬町に地域づくりの現場を学びに行きます！](https://medium.com/furuhashilab/yokoze部週報-横瀬町に地域づくりの現場を学びに行きます-94a2fffc58c4) | ENgaWAインターン | engawa-internship | stories/internship-preview.md |
| 2026-10-05 | [横瀬インターン頑張るぞー](https://medium.com/furuhashilab/横瀬インターン頑張るぞー-02f02f7d34e7) | ENgaWAインターン | engawa-internship | stories/internship-day1.md |
| 2026-10-20 | [横瀬まできて地図作ってた件【Youth2】](https://medium.com/furuhashilab/横瀬まできて地図作ってた件-youth2-18a4bf8f90ce) | ENgaWAインターン（Youth2 の週報として投稿） | engawa-internship | stories/internship-tourism-map.md |
| 2026-10-20 | [【横瀬部週報】横瀬インターン第2陣が終了！今回は何してきたん？](https://medium.com/furuhashilab/横瀬部週報-横瀬インターン第2陣が終了-今回は何してきたん-2479f79f9a8d) | ENgaWAインターン | engawa-internship | stories/internship-wrapup.md |

仕様書で「確認済みの関連活動記事」とされていた 2 本（横瀬インターン頑張るぞー／横瀬まできて地図作ってた件）は、URL とタイトルが存在することを再確認した。内容から ENgaWAインターンの記事と判断し、横瀬部の自主活動とは区別して `collaborative` にしている。

### 下書き（台帳にあるが非公開・7本）

| 公開日 | タイトル | 保留の理由 | ファイル |
|---|---|---|---|
| 2026-05-18 | [古橋研ってジオ展だけでガチャガチャやるわけじゃないのよ‼！](https://medium.com/furuhashilab/古橋研ってジオ展だけでガチャガチャやるわけじゃないのよ-ea5e631453f6) | 芦ヶ久保ガチャ（バンダナ）企画。仕様書 §13 により確認まで非公開 | stories/gacha-rethink.md |
| 2026-06-04 | [【横瀬部週報】バンダナを作ろう](https://medium.com/furuhashilab/横瀬部週報-バンダナを作ろう-6a7db0a23829) | 同上 | stories/bandana-design.md |
| 2026-06-15 | [【横瀬部週報】いや、「そもそも1000円ガチャって何なんだ」について調べた件](https://medium.com/furuhashilab/横瀬部週報-いや-そもそも1000円ガチャって何なんだ-について調べた件-6299e5239e05) | 同上 | stories/gacha-research.md |
| 2026-06-28 | [【6/30横瀬部週報】植物栽培マンへの道](https://medium.com/furuhashilab/6-30横瀬部週報-植物栽培マンへの道-900cc5d2692d) | 同上（日本時間では 6/29） | stories/plant-kit.md |
| 2026-07-07 | [【YOKOZE部週報】植物栽培マン、ガチャから芽を出すための作戦会議](https://medium.com/furuhashilab/yokoze部週報-植物栽培マン-ガチャから芽を出すための作戦会議-e1f4b2ff82e0) | 同上 | stories/plant-kit-plan.md |
| 2026-10-25 | [【横瀬部】勝手にハッカソン!Museを使ってみた。](https://medium.com/furuhashilab/横瀬部-勝手にハッカソン-museを使ってみた-cc8d0f49aef0) | 成果物のファイル名が YOKOZE Atlas 向け。活動の位置づけを確認中。成果物リンクは 2026-10-27 までの期限付き | stories/muse-hackathon.md |
| 2026-11-17 | [【横瀬部週報】寺坂棚田って、誰がどうやって維持してるの？](https://medium.com/furuhashilab/横瀬部週報-寺坂棚田って-誰がどうやって維持してるの-49039fedde59) | 寺坂棚田の活動。稲刈りの手伝いは個人の活動で、時期も不明。写真に人物 | stories/terasaka-who-maintains.md |

### 対象外（台帳にも登録していない）

| 公開日 | タイトル | 理由 |
|---|---|---|
| 2026-10-12 | [deck.gl-raster使ってみた件](https://medium.com/furuhashilab/deck-gl-raster使ってみた件-f108e6b35f75) | 研究室のハッカソン課題（授業・研究） |
| 2026-05〜06 | ドローン部の週報（横瀬の防災訓練・ドローン合宿に触れるもの） | 他部門の活動 |
| 2026-01 | 武甲山型ガチャのハッカソン 4 本 | 2025 年度の研究室ハッカソン |

About の「古橋研究室と横瀬町」で、横瀬部の活動ではないことを明記したうえで、次の 4 本にリンクしている：2022-01-25 ゼミ論（放射線量の測定）、2022-06-20 横瀬町災害時初動訓練、2024-06-18 ドローンの防災飛行訓練、2025-06-17 横瀬町防災訓練。

## 2. 標高・地形

| 項目 | 内容 |
|---|---|
| データ | 国土地理院 標高タイル **DEM10B**（PNG 形式、`https://cyberjapandata.gsi.go.jp/xyz/dem_png/{z}/{x}/{y}.png`、ズーム 14） |
| 利用条件 | 国土地理院コンテンツ利用規約（出典の明示で利用可。CC BY 4.0 互換）。「国土地理院 標高タイル（DEM10B）を加工して作成」と表示 |
| 対象範囲 | 東経 139.060–139.200°、北緯 35.915–36.020°（町域に周辺の稜線を加えた矩形） |
| 座標参照系 | SVG：Web メルカトル（EPSG:3857 のタイル座標、ズーム 14 のピクセル単位を原点平行移動）。GeoJSON：経緯度（WGS84。JGD2011 との差は表示上無視できる） |
| 処理 | タイル取得 → モザイク → ガウシアン平滑化 → マーチングスクエア（scikit-image）で等高線 → Douglas-Peucker で簡略化 → SVG（二次ベジェで平滑化）/ GeoJSON |
| 間隔の比較 | 10 m：111 本・約 14.8 万頂点（線が詰まりすぎる）／20 m：55 本・約 7.4 万頂点／50 m：22 本・約 3.0 万頂点 |
| 採用 | 図版（Hero・背景）は 50 m（250 m ごとに主曲線）、地図は 20 m（100 m ごとに主曲線） |
| 生成物 | `public/terrain/yokoze-contours.svg`（約 300KB、gzip 約 130KB）、`public/geojson/yokoze-contours.geojson`、`src/data/terrain-meta.json` |
| 町域内の統計 | 最小 204.8 m、最大 1301.3 m（35.9516°N, 139.0978°E。武甲山山頂付近）、面積 約 49.1 km²（N03 ポリゴンを局所平面に投影して算出） |
| 注意 | 1301.3 m は 10 m メッシュのセル値で、公表されている武甲山の標高とは一致しない。サイトでは「DEM最大値」「DEM10B・町域内」と明記し、公表標高とは別に表示している |

地図の陰影と下地には、同じ標高タイルと地理院タイル「淡色地図」（`pale`）を MapLibre から直接読み込んでいる。

### 標高の 3 つの値（YK-03）

| 値 | 内容 | 出典・算出 | 表示場所 |
|---|---|---|---|
| 武甲山の公表標高 | 1,304 m | 武甲山資料館「ハイキングコース」<https://www.bukohzan.jp/hike02.html>（「標高1304メートルの武甲山」の記載を 2026-12-01 に確認）。`src/data/landmarks.ts` | Hero の山頂ラベル、About |
| DEM から算出した町域内最大値 | 1301.3 m | 国土地理院 DEM10B の町域内セルの最大値（`src/data/terrain-meta.json`） | Hero の山頂ラベル（「DEM最大値」）、About、フッター |
| スクロール標高 | 204.8〜1301.3 m を連続的に表示 | ページのスクロール位置を、DEM の町域内最小値〜最大値に線形に置き換えた**演出値**。現在地の標高・実測値ではない | 画面端の標高計。意味は Hero 下部の注記と About に記載 |

## 2-2. データの利用条件（YK-09、2026-12-01 確認）

| データ | 利用条件 | 確認したページ | 表示している帰属 |
|---|---|---|---|
| 地理院タイル（淡色地図・標高タイル） | ウェブサイト等でリアルタイムに読み込む場合、出典の明示のみで申請不要。出典は「国土地理院」「地理院タイル」等と記載し、地理院タイル一覧ページへリンクする。淡色地図は基本測量成果（電子地形図（タイル）） | https://maps.gsi.go.jp/development/ （地理院タイルのご利用について） | 地図内：「地理院タイル（淡色地図）」「地理院タイル（標高タイル）」→ 一覧ページへリンク。地図下・フッターにも同じリンク |
| DEM10B を加工した等高線（SVG / GeoJSON） | 国土地理院コンテンツ利用規約。基本測量成果のため、測量法に基づく申請が必要な場合がある（「デザイン、内部利用、テレビ番組、書籍の挿入図などは申請不要」との記載あり）。**今回の用途で申請不要かどうかは確認できていない**（CONTENT_TODO A1d） | https://www.gsi.go.jp/LAW/2930-index.html | 「国土地理院 標高タイル（DEM10B）を加工して作成」 |
| 国土数値情報 行政区域（N03） | オープンデータ（CC BY 4.0） | https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N03-2025.html （使用許諾条件の欄） | 「国土数値情報（行政区域データ）（国土交通省）を加工して作成」＋データページへリンク |
| OpenStreetMap（活動地点の座標） | ODbL。OpenStreetMap へのクレジット（帰属表示）と、ODbL で提供されていることの明示が必要。著作権ページへのリンクで明示できる | https://www.openstreetmap.org/copyright | 「© OpenStreetMap contributors」→ 著作権ページへリンク、「（ODbL / Open Database License）」 |

帰属リンクは地図内（MapLibre の帰属表示、下線付き、Tab で到達可能）と、地図直下の「地図の出典」（常時表示）の両方に置いている。スマートフォンでは地図内の帰属表示を折りたたんで開始するが、ⓘ ボタン（キーボード操作可）で開け、地図直下の出典は常に表示される。

## 3. 町域

国土交通省 国土数値情報「行政区域データ（N03）」2025 年 1 月 1 日時点・埼玉県、行政区域コード 11361（横瀬町）。
<https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N03-2025.html>
元データは `data-src/`（Git 管理外）に置き、`scripts/generate-contours.py --n03` で読み込む。

## 4. 活動地点（src/data/locations.json）

| ID | 名称 | そこで行った活動（出典） | 座標の出典 |
|---|---|---|---|
| terasaka-tanada | 寺坂棚田 | インターン第2陣の稲刈り（第2陣終了の週報） | OSM node 2385059767「横瀬町寺坂棚田」。提供写真の撮影位置（EXIF）とも数十 m 以内で一致 |
| ekimae-shokudo | ENgaWA 駅前食堂 | 観光マップ制作のための聞き取り（地図作ってた件） | OSM way 229970241 の重心 |
| yokoze-town-hall | 横瀬町役場 | インターン隊員の委嘱式（頑張るぞー） | OSM way 482425740 の重心 |

座標は © OpenStreetMap contributors（ODbL）。ブドウの収穫・日本酒マルシェ・ENgaWA の各施設見学は、場所が特定できないため地図に載せていない。

## 5. 写真（src/data/images.json）

提供写真 17 枚を実際に見て内容を確認した。撮影日時は EXIF で 2026-10-06〜10-17（インターン第2陣の期間と重なる）。

| 使用 ID | 元ファイル | 内容 |
|---|---|---|
| buko-harvest | IMG_8663.JPG | 実りの田と町並み、武甲山 |
| buko-clouds | IMG_8778 2.JPG | 稲穂と雲のかかる武甲山 |
| buko-stubble | IMG_8851 3.JPG | 刈り取りの進む田と武甲山 |
| buko-gold | IMG_8662 2.JPG | 稲穂越しの武甲山（Hero） |
| rice-rows | IMG_8776 2.JPG | 段状の田 |
| buko-dusk | IMG_8842 2.JPG | 刈り終えた田と夕方の武甲山（遠くの車はナンバー判読不可を確認） |
| buko-street | IMG_8839.JPG | 住宅の向こうの武甲山（台帳登録のみ、未使用） |
| grape-trellis | IMG_8617 2.JPG | 袋掛けされたブドウ棚 |
| temple-gate | IMG_8825.JPG | 「萬松山」の扁額の山門（台帳登録のみ、未使用） |
| goka-do | IMG_8831.JPG | 「秩父観音霊場第五番 語歌堂」の石碑 |

**使っていない写真**

| 元ファイル | 理由 |
|---|---|
| IMG_8695.JPG / IMG_8696 2.JPG | 稲刈り中の人物が写っている |
| IMG_8703.JPG | 川の写真。奥の橋の下に人影のようなものがあるため保留 |
| IMG_8610 2.JPG | 「WELCOME TO YOKOZE!」の室内サイン。撮影場所が不明 |
| IMG_8615.JPG | A·STA·BA の店先。私物（リュック）が写っている |
| IMG_8665.JPG | 観光案内板。第三者の地図・イラストの著作物が主題 |
| IMG_8832 2.JPG | 寺院の本堂。語歌堂と同じ場所の補助カットのため未使用（問題はなし） |

写真の位置情報（GPS）は、地点の照合にだけ使い、公開ファイルからは削除している（`scripts/optimize-images.py` が新しい画像にピクセルだけをコピーする）。

## 6. 外部リンク（src/data/site.ts）

| リンク | 確認結果（2026-11-30） |
|---|---|
| https://medium.com/furuhashilab | 自動取得は 403（Cloudflare）。ブラウザ（Playwright）では表示を確認 |
| https://furuhashilab.com/ | 200（「古橋研究室 \| 一億総伊能化」）。Medium publication の説明文に記載のある URL |
| https://github.com/furuhashilab | 200。同上 |
| https://www.aoyama.ac.jp/ | 200 |
| https://github.com/furuhashilab/Yokozeweb | 200（2026-12-01）。このサイトのソースコード（公開リポジトリ） |
| https://github.com/furuhashilab/Yokozeweb/issues/2 | 200（2026-12-03）。サイトの不具合報告用の Issue（#2「不具合報告」）。フッターの「不具合を報告する」からリンクし、報告はこの Issue へのコメントで受け付ける |
