// static/export.js のテスト（Node 標準の node:test を使う。外部パッケージ不要）
// 実行: node --test tests/js/*.test.js（Node 22 はディレクトリを渡せないのでファイルを並べる）
// pytest からは tests/test_export_js.py 経由で実行される（node がなければ skip）

'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// export.js はブラウザ用のスクリプトなので、vm で読み込んで関数を取り出す
function loadExport() {
  const file = path.join(__dirname, '..', '..', 'static', 'export.js');
  const ctx = { console, document: {}, window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(file, 'utf8') +
    '\n;this.E = { entryToBibtex, entryToHayagriva, entryToRefText, entryToRIS, entryToCSLJSON };', ctx);
  return ctx.E;
}

const E = loadExport();

// vm のコンテキストで作られたオブジェクトを、この側の普通のオブジェクトに直す
function plain(obj) {
  return JSON.parse(JSON.stringify(obj));
}

// 信学技報：巻・号・報告番号がすべてある
const ieice = {
  id: 'ieice', type: 'conference', title: 'T', authors: ['A', 'B'], date: '2026-12-01',
  location: '東京', note: 'memo',
  source: { proceedings: '信学技報', volume: 126, number: 282, report_number: 'SS2026-37', pages: '1-6' },
};

// 情報処理学会研究報告：巻が文字列、報告番号なし
const ipsj = {
  id: 'ipsj', type: 'conference', title: 'T', authors: ['A'], date: '2026-11',
  source: { proceedings: '情報処理学会研究報告', volume: '2026-SE-223', number: 38, pages: '1-8' },
};

// 従来の書き方：proceedings に全部まとめる
const legacy = {
  id: 'legacy', type: 'conference', title: 'T', authors: ['A'], date: '2026-11',
  source: { proceedings: '信学技報, vol.126, no.282, SS2026-37', pages: '1-6' },
};

const report = {
  id: 'rep', type: 'report', title: 'T', authors: ['A'],
  source: { institution: 'X', number: 'TR-2024-001' },
};

const journal = {
  id: 'jn', type: 'journal', title: 'T', authors: ['A'],
  source: { journal_name: 'J', volume: 67, number: 4, pages: '111-122' },
};

const journalNullVolume = {
  id: 'nv', type: 'journal', title: 'T', authors: ['A'],
  source: { journal_name: 'J', volume: null, number: 4 },
};

// ---- BibTeX ----

test('BibTeX: conference の巻・号を出力し、報告番号は note の先頭に足す', () => {
  const bib = E.entryToBibtex(ieice);
  assert.match(bib, /^@inproceedings\{ieice,/);
  assert.match(bib, /volume = 126,/);
  assert.match(bib, /number = 282,/);
  assert.match(bib, /booktitle = \{信学技報\}/);
  assert.match(bib, /note = \{SS2026-37; memo\}/);
});

test('BibTeX: 数字でない volume は {} で囲む', () => {
  const bib = E.entryToBibtex(ipsj);
  assert.match(bib, /volume = \{2026-SE-223\},/);
  assert.match(bib, /number = 38,/);
  assert.doesNotMatch(bib, /note =/);
});

test('BibTeX: 従来の書き方は volume・number を出さない', () => {
  const bib = E.entryToBibtex(legacy);
  assert.doesNotMatch(bib, /volume =|number =/);
  assert.match(bib, /booktitle = \{信学技報, vol\.126, no\.282, SS2026-37\}/);
});

test('BibTeX: report の number は {} で囲んで 1 回だけ出す', () => {
  const bib = E.entryToBibtex(report);
  const numbers = bib.match(/number = /g) || [];
  assert.equal(numbers.length, 1);
  assert.match(bib, /number = \{TR-2024-001\}/);
});

test('BibTeX: journal の巻・号', () => {
  const bib = E.entryToBibtex(journal);
  assert.match(bib, /volume = 67,/);
  assert.match(bib, /number = 4,/);
});

test('BibTeX: null の volume は出さない', () => {
  const bib = E.entryToBibtex(journalNullVolume);
  assert.doesNotMatch(bib, /volume =|null/);
  assert.match(bib, /number = 4/);
});

// ---- 参考文献テキスト ----

test('reftext: conference は 論文集, Vol, No, 報告番号, 開催地, pp の順', () => {
  assert.equal(E.entryToRefText(ieice),
    'A, B: "T", 信学技報, Vol.126, No.282, SS2026-37, 東京, pp.1-6 (2026).');
  assert.equal(E.entryToRefText(ipsj),
    'A: "T", 情報処理学会研究報告, Vol.2026-SE-223, No.38, pp.1-8 (2026).');
});

test('reftext: 従来の書き方はそのまま出す', () => {
  assert.equal(E.entryToRefText(legacy),
    'A: "T", 信学技報, vol.126, no.282, SS2026-37, pp.1-6 (2026).');
});

test('reftext: journal と null の volume', () => {
  assert.equal(E.entryToRefText(journal), 'A: "T", J, Vol.67, No.4, pp.111-122.');
  assert.equal(E.entryToRefText(journalNullVolume), 'A: "T", J, No.4.');
});

// ---- Hayagriva ----

test('Hayagriva: conference の巻・号・報告番号は proceedings parent に入れる', () => {
  const parent = plain(E.entryToHayagriva(ieice)).ieice.parent;
  assert.deepEqual(parent, {
    type: 'proceedings', title: '信学技報', location: '東京',
    volume: 126, issue: 282, 'serial-number': { serial: 'SS2026-37' },
  });
});

test('Hayagriva: 報告番号がなければ serial-number を作らない', () => {
  const parent = plain(E.entryToHayagriva(ipsj)).ipsj.parent;
  assert.equal(parent.volume, '2026-SE-223');
  assert.equal(parent.issue, 38);
  assert.equal(parent['serial-number'], undefined);
});

// ---- RIS ----

test('RIS: conference の巻・号・報告番号は VL・IS・M1', () => {
  const ris = E.entryToRIS(ieice).split('\n');
  assert.ok(ris.includes('VL  - 126'));
  assert.ok(ris.includes('IS  - 282'));
  assert.ok(ris.includes('M1  - SS2026-37'));
});

test('RIS: 従来の書き方は VL・IS・M1 を出さない', () => {
  const ris = E.entryToRIS(legacy);
  assert.doesNotMatch(ris, /^(VL|IS|M1) /m);
});

// ---- CSL-JSON ----

test('CSL-JSON: conference の巻・号・報告番号は volume・issue・number', () => {
  const csl = plain(E.entryToCSLJSON(ieice));
  assert.equal(csl.volume, '126');
  assert.equal(csl.issue, '282');
  assert.equal(csl.number, 'SS2026-37');
});

test('CSL-JSON: 報告番号がなければ number を出さない', () => {
  const csl = plain(E.entryToCSLJSON(ipsj));
  assert.equal(csl.volume, '2026-SE-223');
  assert.equal(csl.issue, '38');
  assert.equal(csl.number, undefined);
});
