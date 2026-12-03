/**
 * Unit tests for the export filters and the JSON writer (v0.3.0).
 * Same slicing technique as test_csv.js: load the relevant popup.js
 * functions into a bare VM context (no DOM / chrome APIs needed).
 */
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '..', 'popup.js'), 'utf8');

function slice(from, to) {
  const a = src.indexOf(from);
  const b = src.indexOf(to);
  if (a < 0 || b < 0 || b <= a) throw new Error('slice fail: ' + from + ' -> ' + to);
  return src.slice(a, b);
}

const code = [
  slice('const CSV_HEADERS', 'function reviewRow'),
  slice('function reviewRow', 'function csvEscape'),
  slice('function csvEscape', 'function buildJson'),
  slice('function buildJson', 'function applyFilters'),
  slice('function applyFilters', 'function relToDate'),
  slice('function relToDate', 'function distFromReviews'),
  'module.exports = { buildJson, applyFilters, relToDate };',
].join('\n');

const m = { exports: {} };
vm.runInNewContext(code, {
  module: m,
  exports: m.exports,
  Date,
  Math,
  JSON,
  Number,
  String,
  parseInt,
  parseFloat,
  isNaN,
  console,
});

const { buildJson, applyFilters, relToDate } = m.exports;

let fails = 0;
function expect(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) fails++;
  console.log(
    (ok ? 'PASS' : 'FAIL') +
      ' ' +
      name +
      ' = ' +
      JSON.stringify(got) +
      (ok ? '' : ' want ' + JSON.stringify(want))
  );
}

const rows = [
  { id: 'a', name: 'Ani', rating: '5', text: 'Kopi enak, parkir luas', photos: 2, date: '2 weeks ago', likes: '3' },
  { id: 'b', name: 'Budi', rating: '3', text: '', photos: 0, date: '1 month ago', likes: '' },
  { id: 'c', name: 'Citra', rating: '4,5', text: 'Tempatnya bersih tapi PARKIR sempit', photos: 1, date: 'Jan 12, 2025', likes: '12' },
  { id: 'd', name: 'Dewi', rating: '1', text: 'Pelayanan lambat', photos: 0, date: '3 days ago', likes: '' },
];

/* ---- min stars ---- */
expect('minStars=0 keeps all', applyFilters(rows, {}).length, 4);
expect('minStars=4 keeps 5 and 4.5', applyFilters(rows, { minStars: 4 }).map((r) => r.id), ['a', 'c']);
expect('minStars=5 keeps only 5', applyFilters(rows, { minStars: 5 }).map((r) => r.id), ['a']);

/* ---- text only ---- */
expect('textOnly drops star-only', applyFilters(rows, { textOnly: true }).map((r) => r.id), ['a', 'c', 'd']);

/* ---- keyword include / exclude ---- */
expect('keyword include kopi', applyFilters(rows, { keyword: 'kopi' }).map((r) => r.id), ['a']);
expect('keyword OR include', applyFilters(rows, { keyword: 'kopi, lambat' }).map((r) => r.id), ['a', 'd']);
expect('keyword exclude parkir', applyFilters(rows, { keyword: '-parkir' }).map((r) => r.id), ['b', 'd']);
expect(
  'keyword include + exclude',
  applyFilters(rows, { keyword: 'parkir, -sempit' }).map((r) => r.id),
  ['a']
);
expect('keyword is case-insensitive', applyFilters(rows, { keyword: 'PARKIR' }).length, 2);

/* ---- combined ---- */
expect(
  'minStars + textOnly + keyword',
  applyFilters(rows, { minStars: 4, textOnly: true, keyword: 'kopi' }).map((r) => r.id),
  ['a']
);

/* ---- empty input safety ---- */
expect('null reviews', applyFilters(null, {}), []);
expect('empty filter object', applyFilters(rows, undefined).length, 4);

/* ---- JSON writer ---- */
const place = { name: 'Cafe Test', url: 'https://maps/1', rating: '4.7', reviewCount: '1.234' };
const json = buildJson(rows, place, '2026-11-13T00:00:00Z');
const parsed = JSON.parse(json);

expect('json generator', parsed.generator, 'Maps Reviews Exporter');
expect('json count', parsed.review_count, 4);
expect('json place name', parsed.place.name, 'Cafe Test');
expect('json rows length', parsed.reviews.length, 4);
expect('json rating numeric', parsed.reviews[0].rating, 5);
expect('json comma rating', parsed.reviews[2].rating, 4.5);
expect('json empty rating null', JSON.parse(buildJson([{ id: 'z', rating: '' }], null, 'x')).reviews[0].rating, null);
expect('json iso date relative', parsed.reviews[0].review_date_iso, relToDate('2 weeks ago'));
expect('json iso date absolute', parsed.reviews[2].review_date_iso, '2025-01-12');
expect('json likes parsed', parsed.reviews[2].likes, 12);
expect('json likes empty null', parsed.reviews[3].likes, null);
expect('json photo count', parsed.reviews[0].photo_count, 2);
expect('json null place', JSON.parse(buildJson(rows, null, 'x')).place, null);
expect('json is pretty-printed', json.includes('\n  "reviews"'), true);

if (fails) {
  console.log(`\n${fails} TEST(S) FAILED`);
  process.exit(1);
}
console.log('\nALL FILTER/JSON TESTS PASSED');
