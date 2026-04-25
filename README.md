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
├── ecosystem.config.js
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

## Production Deployment With PM2 And Nginx

The simplest production setup is:

- Node.js app running on localhost with PM2
- Nginx reverse proxy on ports `80` and `443`
- domain `chandassu.sanchaya.net` pointing to the server

### 1. Prepare The Server

Install system packages:

```bash
sudo apt update
sudo apt install -y nginx
```

Install Node.js and npm using your preferred method. Node.js 18+ is recommended.

Install PM2 globally:

```bash
sudo npm install -g pm2
```

### 2. Clone The Repository

```bash
cd /var/www
sudo mkdir -p /var/www/chandassu
sudo chown -R $USER:$USER /var/www/chandassu
cd /var/www/chandassu
git clone https://github.com/sanchaya/kannada-chandassu.git .
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Set The Production Port

The app already respects `process.env.PORT`, so in production it is better to bind it to a local-only port such as `4173` or `3001`.

Example:

```bash
PORT=4173 npm start
```

For PM2, the port is usually configured in the PM2 app definition instead of exporting it manually each time.

### 5. Start The App With PM2

You can run it directly:

```bash
PORT=4173 pm2 start server.js --name kannada-chandassu
```

Or use an ecosystem file.

Included in this repository as `ecosystem.config.js`:

```js
module.exports = {
  apps: [
    {
      name: 'kannada-chandassu',
      script: './server.js',
      cwd: '/var/www/chandassu',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 4173,
      },
    },
  ],
};
```

Then start it with:

```bash
pm2 start ecosystem.config.js
```

Useful PM2 commands:

```bash
pm2 status
pm2 logs kannada-chandassu
pm2 restart kannada-chandassu
pm2 stop kannada-chandassu
pm2 delete kannada-chandassu
```

Enable PM2 on boot:

```bash
pm2 startup
pm2 save
```

### 6. Configure Nginx

Create an Nginx site config:

```bash
sudo nano /etc/nginx/sites-available/chandassu.sanchaya.net
```

Use a config like this:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name chandassu.sanchaya.net;

    client_max_body_size 10M;

    location / {
        proxy_pass http://127.0.0.1:4173;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

Enable the site:

```bash
sudo ln -s /etc/nginx/sites-available/chandassu.sanchaya.net /etc/nginx/sites-enabled/chandassu.sanchaya.net
sudo nginx -t
sudo systemctl reload nginx
```

### 7. Enable HTTPS

If you are using Let’s Encrypt with Certbot:

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d chandassu.sanchaya.net
```

After that, Certbot will usually update the Nginx config automatically to redirect HTTP to HTTPS.

### 8. Update Workflow On The Server

For future deployments:

```bash
cd /var/www/chandassu
git pull origin main
npm install
pm2 restart kannada-chandassu
```

If you use `ecosystem.config.js`, restart with:

```bash
pm2 restart ecosystem.config.js --update-env
```

### 9. Basic Health Checks

Check that the Node app is listening:

```bash
pm2 logs kannada-chandassu
curl http://127.0.0.1:4173/api/catalog
```

Check that Nginx is serving the public domain:

```bash
curl -I http://chandassu.sanchaya.net
curl -I https://chandassu.sanchaya.net
```

### 10. Notes Specific To This App

- `jquery-ime` and other frontend assets are served from the app itself and from external Sanchaya/font sources
- `hypothes.is` is loaded from its hosted embed script
- word meanings are fetched server-side from `pada.sanchaya.net`
- because this app depends on outbound requests to `pada.sanchaya.net`, the server should be allowed normal outbound HTTPS access

### 11. Recommended Production Improvements

- run the app under a dedicated deployment user instead of `root`
- keep the project in a fixed path such as `/var/www/chandassu`
- add log rotation for PM2 logs
- optionally add a firewall rule for `80` and `443` only
- consider adding a small `/health` endpoint later if you want load-balancer or uptime-monitor integration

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
