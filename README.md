# ಛಂದಸ್ಸು ಸಂಚಯ

`ಛಂದಸ್ಸು ಸಂಚಯ` is a Node/Express web application for exploring Kannada metres (`ಛಂದಸ್ಸು`) with a Kannada-first interface, Sanchaya corpus examples, laghu-guru scanning, and word-level meaning lookups.

The project is intended for deployment at `https://chandassu.sanchaya.net`.

## What The App Does

- accepts Kannada text directly in the browser
- supports Kannada transliteration input through `jquery-ime`
- analyzes a stanza or poem and suggests likely Kannada/Sanskrit metres
- displays laghu (`⏑`) and guru (`–`) patterns for each pada
- groups supported metres under:
  - `ಷಟ್ಪದಿ`
  - `ಮಾತ್ರಾ ಛಂದಸ್ಸು`
  - `ಅಚ್ಚ ಕನ್ನಡ ಅಕ್ಕರ`
  - `ವೃತ್ತ (ಸಂಸ್ಕೃತ)`
- provides Sanchaya-only sample texts for each supported metre
- opens a dedicated explainer page for every metre
- lets readers click words and fetch meanings from `pada.sanchaya.net`
- embeds `hypothes.is` for public annotations and highlights

## Corpus Sources

Sample texts in this repository are limited to Sanchaya-related sources such as:

- `vachana.sanchaya.net`
- `sarvajna.sanchaya.net`
- `dasa.sanchaya.net`
- `ranna.sanchaya.net`
- `janna.sanchaya.net`

## Current Meter Coverage

The catalog currently includes:

- `ಷಟ್ಪದಿ`
- `ಭಾಮಿನಿ ಷಟ್ಪದಿ`
- `ವರ್ಧಕ ಷಟ್ಪದಿ`
- `ಪರಿವರ್ಧಿನಿ ಷಟ್ಪದಿ`
- `ಕುಸುಮ ಷಟ್ಪದಿ`
- `ಶರ ಷಟ್ಪದಿ`
- `ಭೋಗ ಷಟ್ಪದಿ`
- `ಉದ್ದಂಡ ಷಟ್ಪದಿ`
- `ಕಂದ ಪದ್ಯ`
- `ತ್ರಿಪದಿ`
- `ರಗಳೆ`
- `ಸಾಂಗತ್ಯ`
- `ಉತ್ಸಾಹ`
- `ಚೌಪದಿ`
- `ಪಿರಿಯಕ್ಕರ`
- `ದೊರೆಯಕ್ಕರ`
- `ನಡು ಅಕ್ಕರ`
- `ಎಡೆ ಅಕ್ಕರ`
- `ಕಿರಿ ಅಕ್ಕರ`
- `ಏಲೆ`
- `ಗೀತಿಕೆ`
- `ಅನುಷ್ಟುಪ್ ಶ್ಲೋಕ`
- `ಇಂದ್ರವಜ್ರ`
- `ಉಪೇಂದ್ರವಜ್ರ`
- `ವಸಂತತಿಲಕ`
- `ಮಂದಾಕ್ರಾಂತ`
- `ಶಾರ್ದೂಲ ವಿಕ್ರೀಡಿತ`
- `ಮತ್ತೇಭ ವಿಕ್ರೀಡಿತ`
- `ಉತ್ಪಲಮಾಲಾ`
- `ಚಂಪಕಮಾಲಾ`
- `ಸ್ರಗ್ಧರಾ`

## Important Status Note

Not all metre rules in the current codebase are equally mature.

- entries marked `ದೃಢೀಕೃತ` are relatively more stable in the current matcher
- entries marked `ಊಹಾತ್ಮಕ` use pattern-based heuristics
- entries marked `ಪರಿಶೀಲನೆ` still need stronger literary validation and tighter rule modeling

This means the app is already useful as an exploratory and editorial aid, but some classifications should still be treated as provisional until more corpus-backed rule refinement is completed.

## Interface Highlights

- white Sanchaya-style layout
- Sanchaya logo and favicon
- top-level tabs for:
  - `ವಿಶ್ಲೇಷಕ`
  - `ಮಾದರಿಗಳು`
  - `ಛಂದಸ್ಸು ವಿವರಣೆ`
- dedicated metre pages at `/meters/:meterKey`
- shared header links to:
  - `https://sanchaya.org`
  - `https://sanchifoundation.org`

## Tech Stack

- Node.js
- Express
- Cheerio
- jQuery
- `jquery-ime`
- `hypothes.is`

## Project Structure

```text
.
├── package.json
├── package-lock.json
├── server.js
├── public
│   ├── assets
│   │   ├── favicon-32x32.png
│   │   └── sanchaya-logo.png
│   ├── css
│   │   └── app.css
│   ├── js
│   │   ├── app.js
│   │   └── meter.js
│   ├── index.html
│   └── meter.html
└── src
    ├── data
    │   └── samples.js
    └── lib
        ├── analyzer.js
        └── meter-catalog.js
```

## How It Works

### 1. Catalog And Sample Data

`src/lib/meter-catalog.js` defines the supported metre groups and their current machine-readable characteristics.

`src/data/samples.js` contains sample texts, source links, attribution, and status information.

### 2. Meter Analysis

`src/lib/analyzer.js`:

- splits input into padas
- segments Kannada aksharas
- derives laghu-guru sequences
- computes matra counts
- compares the observed shape against catalogue entries
- ranks likely matches and returns the best candidates

### 3. Web Application Layer

`server.js`:

- serves static assets
- exposes the metre catalog through `/api/catalog`
- exposes analysis through `/api/analyze`
- proxies word-meaning lookups through `/api/pada`
- serves dedicated metre explainer pages via `/meters/:meterKey`

### 4. Frontend

`public/js/app.js` powers:

- tabbed navigation
- sample loading
- IME initialization
- analysis requests
- laghu-guru rendering
- pada popups

`public/js/meter.js` powers:

- individual metre explainer pages
- rule summaries
- sample rendering
- source links back to Sanchaya sites

## API Endpoints

### `GET /api/catalog`

Returns:

- metre groups
- metre catalog entries
- sample-library metadata and texts

### `POST /api/analyze`

Request body:

```json
{
  "text": "ಪದ್ಯ...",
  "lastGuru": true
}
```

Returns:

- pada breakdown
- laghu-guru sequences
- summary metrics
- best match
- ranked alternative matches

### `GET /api/pada?word=...`

Fetches meanings and related terms from `pada.sanchaya.net`.

## Local Development

### Prerequisites

- Node.js 18+ recommended
- npm

### Install

```bash
npm install
```

### Run

```bash
npm start
```

The app runs on:

```text
http://localhost:4173
```

Port `4173` is used by default in this project.

## Deployment Notes

This repository is designed for hosting behind:

```text
https://chandassu.sanchaya.net
```

Before production deployment, it is worth reviewing:

- reverse proxy or process manager setup
- cache policy for static assets
- CORS/network expectations for third-party integrations
- editorial review of every `ಪರಿಶೀಲನೆ` metre entry

## Validation Done In This Build

The current implementation has already been checked for:

- frontend loading in the in-app browser
- Kannada transliteration input via `jquery-ime`
- per-word meaning lookup from `pada.sanchaya.net`
- tabbed navigation
- dedicated metre pages
- visible Kannada UI labels

## Recommended Next Steps

- strengthen metre rules family-by-family with literary validation
- replace provisional subtype examples with stricter curated examples
- add regression tests for known metre patterns
- add an editorial workflow for reviewing new sample texts
- prepare deployment automation for `chandassu.sanchaya.net`

## License

This repository currently carries the package default `ISC` license as declared in `package.json`. If Sanchaya requires a different project license, update it before wider publication.
