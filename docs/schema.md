# データスキーマ（`data/publications.yaml`）

業績データの書き方の詳細です。全エントリは `entries:` キーの下にリストで記述します。

## 共通フィールド（全種別）

| フィールド | 型 | 必須 | 説明 |
| --- | --- | --- | --- |
| `id` | string | ✅ | 一意 ID。英数字・ハイフン・アンダースコアのみ使用可。詳細ページの URL（`entries/<id>/`）になる |
| `type` | enum | ✅ | 種別（[下記](#種別type)の10種） |
| `title` | string | △ | 日本語タイトル（`title_en` と少なくとも一方必須） |
| `title_en` | string | △ | 英語タイトル（`title` と少なくとも一方必須） |
| `authors` | list[string] | ✅ | 著者リスト（1名以上。記述順に表示） |
| `date` | string | | 発表日・公開日（`YYYY-MM-DD` または `YYYY-MM`） |
| `registered_at` | string | | エントリ登録日（`YYYY-MM-DD`） |
| `organization` | string | | 学会名・組織名 |
| `presenter` | string | | 登壇者（会議・講演の場合） |
| `files` | list | | 添付ファイルリスト（[下記](#添付ファイルfiles)） |
| `url` | string | | DOI または外部 URL |
| `abstract` | string | | アブストラクト。詳細ページに表示し、エクスポートにも含まれる |
| `language` | string | | 言語コード（ISO 639-1: `ja`、`en` 等）。`title` と `title_en` の両方があるとき、Hayagriva エクスポートで使うタイトルを選ぶ（`en` → `title_en`、それ以外 → `title`） |
| `note` | string | | 備考 |

### 添付ファイル（`files`）

各要素に `path`（`files/` 以下のファイル）または `url`（外部 URL）のどちらかを書きます。

```yaml
files:
  - label: "発表スライド"
    path: "files/2024-conf-001-slides.pdf"   # files/ 以下への相対パス
  - label: "論文PDF"
    url: "https://example.com/paper.pdf"     # 外部URLの場合
```

## 種別（`type`）

| 値 | 意味 |
| --- | --- |
| `conference` | 国内会議・国際会議 |
| `journal` | 国内論文誌・国際論文誌 |
| `talk` | 講演 |
| `patent` | 特許 |
| `award` | 受賞 |
| `book` | 書籍 |
| `thesis` | 学位論文（学士・修士・博士） |
| `report` | 技術レポート |
| `misc` | 解説等 |
| `other` | その他 |

## 種別固有フィールド

### `conference`（国内会議・国際会議）

| フィールド | 型 | 説明 |
| --- | --- | --- |
| `scope` | enum | `domestic`（国内）/ `international`（国際） |
| `invited` | bool | 招待講演か |
| `reviewed` | bool | 査読有りか |
| `venue` | string | 会議名 |
| `venue_abbr` | string | 略称（例: `IPSJ`） |
| `location` | string | 開催地 |
| `source` | object | 出典情報（下記） |

```yaml
source:
  proceedings: "情報処理学会第86回全国大会講演論文集"
  pages: "1-123 -- 1-124"
```

`source` に書けるフィールド：

| フィールド | 型 | 説明 |
| --- | --- | --- |
| `proceedings` | string | 論文集・予稿集の名前 |
| `volume` | number / string | 巻（例: `126`、`"2026-SE-223"`） |
| `number` | number / string | 号（例: `282`） |
| `report_number` | string | 報告番号（例: `"SS2026-37"`） |
| `pages` | string | ページ |

`volume`・`number`・`report_number` は任意です。研究会の発表（信学技報・情報処理学会研究報告など）のように巻・号・報告番号がある場合に使います。
詳細ページでは「巻・号」「報告番号」として表示し、各エクスポート形式にも出力します。

```yaml
# 信学技報, vol.126, no.282, SS2026-37, pp.1-6
source:
  proceedings: "信学技報"
  volume: 126
  number: 282
  report_number: "SS2026-37"
  pages: "1-6"

# 情報処理学会研究報告 Vol.2026-SE-223, No.38, pp.1-8
source:
  proceedings: "情報処理学会研究報告"
  volume: "2026-SE-223"
  number: 38
  pages: "1-8"
```

巻・号・報告番号を `proceedings` の文字列にまとめて書く書き方（`proceedings: "信学技報, vol.126, no.282, SS2026-37"`）もそのまま使えます。
ただしその場合、エクスポートでは巻・号が論文集名の一部として出力されます。

### `journal`（国内論文誌・国際論文誌）

| フィールド | 型 | 説明 |
| --- | --- | --- |
| `scope` | enum | `domestic` / `international` |
| `reviewed` | bool | 査読有りか |
| `paper_type` | enum | `full`（フルペーパー）/ `short`（ショートペーパー） |
| `source` | object | 出典情報（下記） |

```yaml
source:
  journal_name: "情報処理学会論文誌"
  volume: 67
  number: 4
  pages: "111-122"
  doi: "10.1234/ipsj.67.111"
```

### `talk`（講演）

| フィールド | 型 | 説明 |
| --- | --- | --- |
| `invited` | bool | 招待講演か |
| `venue` | string | 講演場所・イベント名 |
| `location` | string | 開催地 |
| `source` | object | `description: "自由記述"` |

### `patent`（特許）

```yaml
source:
  patent_number: "特許第1234567号"
  country: "JP"
  status: granted   # applied（出願）/ granted（登録）
```

### `award`（受賞）

```yaml
source:
  award_name: "優秀論文賞"
  org_giving_award: "情報処理学会"
```

### `book`（書籍）

```yaml
source:
  publisher: "オーム社"
  isbn: "978-4-274-XXXXX-X"
  editors:
    - "編者 太郎"
  chapter: "第3章"
  pages: "45-89"
```

### `thesis`（学位論文）

```yaml
source:
  institution: "○○大学大学院"
  degree: doctoral   # bachelor（学士）/ master（修士）/ doctoral（博士）
```

### `report`（技術レポート）

```yaml
source:
  institution: "○○大学情報学研究科"
  number: "TR-2024-001"
```

### `misc`（解説等）・`other`（その他）

```yaml
source:
  description: "自由記述（誌名・媒体名など）"
```

## エントリの例

```yaml
entries:
  - id: "yamada-2024-ipsj-example"
    type: conference
    title: "サンプル論文タイトル"
    title_en: "Sample Paper Title"
    authors:
      - "山田 太郎"
      - "鈴木 花子"
    date: "2024-03-15"
    registered_at: "2024-03-20"
    organization: "情報処理学会"
    presenter: "山田 太郎"
    scope: domestic
    invited: false
    reviewed: false
    venue: "情報処理学会 第86回全国大会"
    venue_abbr: "IPSJ"
    location: "東京"
    source:
      proceedings: "情報処理学会第86回全国大会講演論文集"
      pages: "1-1 -- 1-2"
    files:
      - label: "発表スライド"
        path: "files/yamada-2024-ipsj-example-slides.pdf"
    url: "https://doi.org/xxxx"
    note: ""
```

## ビルド時のチェック

`python build.py` は次の点を確認し、違反があればエラーを出して止まります。

- `id` が重複していないか、使えない文字を含んでいないか
- `title` / `title_en` の少なくとも一方があるか
- `authors` が1名以上いるか
- `type` が上記10種のいずれかか
- `date`・`registered_at` の形式と日付の妥当性
- `scope`・`paper_type`（journal）・`source.status`（patent）・`source.degree`（thesis）の値が上記の選択肢のいずれかか
- `files` の各要素に `path` または `url` があるか
