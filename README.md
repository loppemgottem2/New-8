# New-8 · ToolsGalore

A free everyday tools site (tip and bill splitter, word counter, random picker, unit converter, password maker) that makes money from Google AdSense. It works on phones and PCs, and it has a private earnings console.

## Files
| File | What it is |
|---|---|
| `index.html` | The main site with all the tools and ad spaces |
| `privacy.html` | Privacy policy (AdSense requires one) |
| `dashboard.html` | Your private earnings console |
| `config.js` | **The only file you need to edit** |
| `ads.js` | Fills the ad spaces with AdSense ads |
| `ads.txt` | Lets ad buyers confirm the ads are yours (add your ID) |

## Turn on GitHub Pages
Settings → Pages → Source: **Deploy from a branch** → `main` / `(root)` → Save.
The site goes live at `https://<your-username>.github.io/New-8/`.

## Start earning
1. Apply at https://adsense.google.com with your Pages URL.
2. Once you're approved, put your `ca-pub-…` ID in `config.js` and `ads.txt`.
3. Create 4 display ad units and paste their slot IDs into `config.js`.
4. In AdSense → Ads → Auto ads, turn on **Anchor** (sticky mobile bar) and **Vignette** (full-screen ads between pages).

## Private earnings console (`dashboard.html`)
1. In Google Cloud Console, enable the **AdSense Management API**.
2. Create an **OAuth client ID** (type: Web application) and add `https://<your-username>.github.io` as an authorized JavaScript origin.
3. Paste the client ID into `config.js`.
4. Open `/New-8/dashboard.html` and sign in with your AdSense Google account.

Only the Google account that owns the AdSense account can see the numbers. Anyone else who opens the page gets nothing. Use **Preview with demo data** to see the layout before you're set up.
