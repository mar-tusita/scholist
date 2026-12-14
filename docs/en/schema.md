# Data Schema (`data/publications.yaml`)

How to write publication entries. All entries are listed under the `entries:` key.

## Common fields (all types)

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | string | ✅ | Unique ID. Letters, digits, hyphens and underscores only. Used in the detail page URL (`entries/<id>/`) |
| `type` | enum | ✅ | Entry type (one of the 10 [below](#entry-types-type)) |
| `title` | string | △ | Japanese title (at least one of `title` / `title_en` is required) |
| `title_en` | string | △ | English title (at least one of `title` / `title_en` is required) |
| `authors` | list[string] | ✅ | Author list (at least one; shown in the order written) |
| `date` | string | | Presentation / publication date (`YYYY-MM-DD` or `YYYY-MM`) |
| `registered_at` | string | | Date the entry was registered (`YYYY-MM-DD`) |
| `organization` | string | | Society or organization name |
| `presenter` | string | | Presenter (for conferences and talks) |
| `files` | list | | Attached files ([below](#attached-files-files)) |
| `url` | string | | DOI or external URL |
| `abstract` | string | | Abstract. Shown on the detail page and included in exports |
| `language` | string | | Language code (ISO 639-1: `ja`, `en`, etc.). When both `title` and `title_en` exist, selects the title used in Hayagriva export (`en` → `title_en`, otherwise → `title`) |
| `note` | string | | Notes |

### Attached files (`files`)

Each item needs either `path` (a file under `files/`) or `url` (an external URL).

```yaml
files:
  - label: "Slides"
    path: "files/2024-conf-001-slides.pdf"   # relative path under files/
  - label: "Paper PDF"
    url: "https://example.com/paper.pdf"     # external URL
```

## Entry types (`type`)

| Value | Meaning |
| --- | --- |
| `conference` | Domestic / international conference |
| `journal` | Domestic / international journal |
| `talk` | Talk |
| `patent` | Patent |
| `award` | Award |
| `book` | Book |
| `thesis` | Thesis (bachelor's, master's, doctoral) |
| `report` | Technical report |
| `misc` | Commentary, etc. |
| `other` | Other |

## Type-specific fields

### `conference`

| Field | Type | Description |
| --- | --- | --- |
| `scope` | enum | `domestic` / `international` |
| `invited` | bool | Invited talk or not |
| `reviewed` | bool | Peer-reviewed or not |
| `venue` | string | Conference name |
| `venue_abbr` | string | Abbreviation (e.g. `IPSJ`) |
| `location` | string | Location |
| `source` | object | Source information (below) |

```yaml
source:
  proceedings: "Proceedings of the 86th National Convention of IPSJ"
  pages: "1-123 -- 1-124"
```

### `journal`

| Field | Type | Description |
| --- | --- | --- |
| `scope` | enum | `domestic` / `international` |
| `reviewed` | bool | Peer-reviewed or not |
| `paper_type` | enum | `full` (full paper) / `short` (short paper) |
| `source` | object | Source information (below) |

```yaml
source:
  journal_name: "IPSJ Journal"
  volume: 67
  number: 4
  pages: "111-122"
  doi: "10.1234/ipsj.67.111"
```

### `talk`

| Field | Type | Description |
| --- | --- | --- |
| `invited` | bool | Invited talk or not |
| `venue` | string | Venue or event name |
| `location` | string | Location |
| `source` | object | `description: "free text"` |

### `patent`

```yaml
source:
  patent_number: "JP 1234567"
  country: "JP"
  status: granted   # applied / granted
```

### `award`

```yaml
source:
  award_name: "Best Paper Award"
  org_giving_award: "IPSJ"
```

### `book`

```yaml
source:
  publisher: "Ohmsha"
  isbn: "978-4-274-XXXXX-X"
  editors:
    - "Taro Editor"
  chapter: "Chapter 3"
  pages: "45-89"
```

### `thesis`

```yaml
source:
  institution: "Graduate School of XX University"
  degree: doctoral   # bachelor / master / doctoral
```

### `report`

```yaml
source:
  institution: "Graduate School of Informatics, XX University"
  number: "TR-2024-001"
```

### `misc` / `other`

```yaml
source:
  description: "Free text (magazine, medium, etc.)"
```

## Example entry

```yaml
entries:
  - id: "yamada-2024-ipsj-example"
    type: conference
    title: "サンプル論文タイトル"
    title_en: "Sample Paper Title"
    authors:
      - "Taro Yamada"
      - "Hanako Suzuki"
    date: "2024-03-15"
    registered_at: "2024-03-20"
    organization: "Information Processing Society of Japan"
    presenter: "Taro Yamada"
    scope: domestic
    invited: false
    reviewed: false
    venue: "The 86th National Convention of IPSJ"
    venue_abbr: "IPSJ"
    location: "Tokyo"
    source:
      proceedings: "Proceedings of the 86th National Convention of IPSJ"
      pages: "1-1 -- 1-2"
    files:
      - label: "Slides"
        path: "files/yamada-2024-ipsj-example-slides.pdf"
    url: "https://doi.org/xxxx"
    note: ""
```

## Checks at build time

`python build.py` checks the following and stops with an error if any is violated:

- `id` is unique and contains no disallowed characters
- At least one of `title` / `title_en` exists
- `authors` has at least one name
- `type` is one of the 10 types above
- `date` and `registered_at` have a valid format and are real dates
- `scope`, `paper_type` (journal), `source.status` (patent) and `source.degree` (thesis) take one of the values listed above
- Each item of `files` has `path` or `url`
