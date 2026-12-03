# 📍 Maps Reviews Exporter

[![Latest Release](https://img.shields.io/github/v/release/zealish/maps-reviews-exporter?style=flat-square&label=download)](https://github.com/zealish/maps-reviews-exporter/releases/latest)
[![CI](https://img.shields.io/github/actions/workflow/status/zealish/maps-reviews-exporter/release.yml?style=flat-square&label=tests%20%26%20build)](https://github.com/zealish/maps-reviews-exporter/actions/workflows/release.yml)

**Turn any Google Maps place page into a clean CSV, Excel or JSON file — in one click.**

> ### [⬇️ Download the latest release](https://github.com/zealish/maps-reviews-exporter/releases/latest)
> Extract the zip → `chrome://extensions` → Developer mode → **Load unpacked** → done.

Google Business Profile has no "download reviews" button, and the Places API only hands you 5 reviews per place. This extension unlocks **all of them** — stars, full text, dates, owner replies, photos and more — straight from the page you're already looking at.

> 🔓 **Unlimited exports.** No subscription. No 100-review cap. No paywall. Ever.

---

## ✨ Why you'll love it

| | |
|---|---|
| 🚀 **One-click export** | Open a business → click Export → download CSV, Excel or JSON. That's it. |
| ♾️ **Truly unlimited** | Every review on the place, no cap, no queue, no Pro tier required. |
| 🔎 **Filters that stick** | Min stars, text-only, keyword include/exclude (`kopi, -parkir`) — applied at export, remembered next time. |
| 📊 **Excel Summary sheet** | Auto-generated: average rating, star distribution, owner reply rate, reviews per month. |
| 🔒 **100% private** | Everything runs locally in your browser. Reviews never touch a server. Zero analytics, zero trackers. |
| 🌍 **Works everywhere** | Auto-detects review panels in 10+ languages (English, Indonesian, French, Spanish, German, Russian…). |
| 🎯 **Packed with data** | 14 columns per review — see full spec below. |

---

## 📦 What you get per review

- Reviewer name + profile link
- Local Guide status & review count
- Star rating
- **Full review text** (automatically expands "More" for you)
- Date as shown **plus** an approximate calendar date (multi-locale aware: *"2 weeks ago"*, *"3 bulan yang lalu"*, *"il y a 5 jours"*…)
- Likes count
- Owner reply + reply date
- Number of photos
- Place name & URL

---

## 🎬 How it works

1. **Open** any business on Google Maps.
2. **Click** the extension icon.
3. **Hit** `Export CSV` or `Export Excel`.
4. **Done.** Your file downloads instantly.

> 💡 **Pro tip:** Sign in to Google first — signed-out browsers only get a "limited view" with a handful of reviews.

---

## ⚙️ Options

- **Max reviews** — set `0` for *everything* (the default), or cap it at any number you like.
- **Scroll delay** — gentle 700–3000 ms pacing so Google stays happy during long exports.
- **Include photos count** — toggle the per-review photo count column.
- **Minimum stars** — keep only 1+/2+/3+/4+ reviews, or 5-star only.
- **Reviews with text only** — skip bare star ratings.
- **Keyword filter** — comma-separated terms are OR'd (`kopi, wifi`), prefix with `-` to exclude (`-parkir`). Matches review text + reviewer name, case-insensitive.
- **JSON button** — same reviews, machine-friendly output (numeric ratings, ISO dates, nulls instead of blanks).

Filters run **after** scraping, so the scrape always stays complete; they only shape the file you download. Your settings are remembered locally via `chrome.storage.local` — nothing leaves the browser.

---

## 📥 Install (30 seconds)

**Option A — Release zip (recommended):**
1. **[⬇️ Download the latest release](https://github.com/zealish/maps-reviews-exporter/releases/latest)** — grab `maps-reviews-exporter-vX.Y.Z.zip`.
2. Extract the zip.
3. Open `chrome://extensions` and enable **Developer mode**.
4. Click **Load unpacked** and select the extracted folder.
5. Open a place on Google Maps → click the icon → export. 🎉

> 📌 **Always get the newest build from the [Releases page](https://github.com/zealish/maps-reviews-exporter/releases)** — every tagged version is automatically tested, packaged, and published there.

**Option B — from source:**
1. Clone this repo.
2. Open `chrome://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and pick this folder.

---

## 🚀 Cutting a release (maintainers)

Every push of a `v*` tag triggers the [release workflow](.github/workflows/release.yml):

1. **Test** — full suite (CSV, Excel, e2e, manifest).
2. **Build** — packages a clean extension zip (extension files only, no tests).
3. **Release** — publishes a GitHub Release with the zip attached.

```bash
# bump version in manifest.json first, then:
git add manifest.json
git commit -m "Release v0.2.2"
git tag v0.2.2
git push origin main --tags
```

---

## 🧪 Tested & verified

- ✅ 60+ assertions across 4 suites: multi-locale date parsing, timezone-safe math, RFC4180 CSV round-trip, UTF-8 BOM
- ✅ Export filters: star threshold, text-only, keyword include/exclude, combined cases, null-safety
- ✅ JSON writer: numeric ratings, ISO dates, null for blanks, pretty-printed payload
- ✅ Excel builder: dual-sheet output validated with SheetJS
- ✅ End-to-end pipeline: DOM extraction → CSV + XLSX
- ✅ Manifest v3 compliance

Run them yourself:

```bash
node tests/test_csv.js
node tests/test_filters.js
node tests/test_xlsx.js
node tests/test_e2e.js
python3 tests/check_manifest.py
```

---

## 📝 Changelog

### 0.3.0
- **JSON export** — third button, numeric ratings, ISO dates, stable keys for automation.
- **Export filters** — minimum stars, text-only, keyword include/exclude (applied post-scrape, so exports stay lossless until you filter).
- **Persistent settings** — options restore on the next open (`storage` permission added).
- **Smarter end-of-feed detection** — localized "end of the list" markers + scroll-height stagnation instead of a fixed retry count.
- **Hardier selectors** — multi-fallback for name/text/date/rating/photos/feed, so one rotated class name no longer kills the export.
- **Empty-export diagnostics** — when nothing is found, the popup shows card/feed counts and a text breadcrumb to triage selector breakage.

### 0.2.1
- Rebrand to *Maps Reviews Exporter*; selector fixes.

---

## 🔧 Troubleshooting

**Export comes back empty?**
1. Make sure you're **signed in to Google** (signed-out = limited view).
2. You must be on a **place page** (`/maps/place/...`), not search results.
3. Google rotates CSS class names occasionally — if extraction breaks, see the selector guide in [`README-DEV.md`](README-DEV.md).

---

## 📄 License & Disclaimer

Released under the [MIT License](LICENSE) — free to use, modify, and distribute.

Use responsibly and respect Google's terms and reviewers' rights.

Not affiliated with or endorsed by Google. Google Maps is a trademark of Google LLC.
