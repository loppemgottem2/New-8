# New-8 · RANKD

**Top-10 charts you scroll through in 3D.** Pick a topic (most expensive things ever, tallest buildings, highest mountains, biggest movies, and more) and fly past each entry from #10 to #1. Every entry is a 3D tower sized to its real value, with a floating photo and a description pulled live from Wikipedia. The page ends with the full chart and links to related topics. It works on phones and PCs, makes money from Google AdSense, and has a private earnings console.

### Add or edit a topic
Open `data.js` and copy one topic block. Give each item a Wikipedia article title (`t`), a display name and a value (`v`). The ranking engine sorts and scales everything, and photos and descriptions load on their own.

## Files
| File | What it is |
|---|---|
| `index.html` + `app.js` | The 3D top-10 chart explorer (main page) |
| `data.js` | All the ranking datasets: edit or add topics here |
| `tools.html` | Bonus everyday tools page |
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
