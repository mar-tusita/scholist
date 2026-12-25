# For developers

## Setup

```bash
pip install -r requirements-dev.txt
```

This installs `pytest` in addition to `requirements-tools.txt` (the production dependencies plus `bibtexparser` for the importer).

## Running tests

```bash
pytest -v
```

`tests/test_build.py` contains unit tests for `build.py` logic functions (`validate`, `sort_entries`, `highlight_authors`, `read_version`, `generate_sitemap`).

When modifying `build.py`, verify that all tests continue to pass.

Tests for `static/export.js` live in `tests/js/` and use Node's built-in `node:test` (no extra packages).
They run from `pytest` through `tests/test_export_js.py` and are skipped when the `node` command is not available.
To run them with Node alone:

```bash
node --test tests/js/*.test.js
```

## Local build verification

```bash
python build.py
```

Open `public/index.html` in a browser to verify behavior.

## File structure (tool side)

| File | Purpose |
| --- | --- |
| `build.py` | Static site generator |
| `templates/` | Jinja2 templates |
| `static/` | CSS and JavaScript |
| `data/` | Sample data (used as test fixtures) |
| `tests/` | pytest test suite |
| `pyproject.toml` | Version and pytest configuration |
| `requirements.txt` | Production dependencies (PyYAML, Jinja2) |
| `requirements-dev.txt` | Development dependencies (`requirements-tools.txt` + pytest) |

## Release procedure

1. Update the version in `pyproject.toml`
2. Rename `## [Unreleased]` in `CHANGELOG.md` to `## [X.Y.Z] - YYYY-MM-DD` and add an empty `## [Unreleased]` above it
   (no `v` in the heading: `release-asset.yml` extracts the `## [X.Y.Z]` section as the release notes)
3. Commit and push:

   ```bash
   git add pyproject.toml CHANGELOG.md
   git commit -m "chore: release X.Y.Z"
   git push origin main
   ```

4. Create and push a tag (this triggers the full Release + zip upload automatically):

   ```bash
   git tag vX.Y.Z
   git push origin vX.Y.Z
   ```

> **Writing release notes manually:** If you run `gh release create vX.Y.Z --title "..." --notes "..."` before step 4, the workflow will skip creating the Release and only upload the zip.
