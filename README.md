# Kingdom 428 · Legion of Death

The Viking Rise kingdom site for Kingdom 428 and the [xLoD] alliance. The site and its backend run on Cloudflare Pages. The same pages also work on GitHub Pages.

## Files

| Path | What it is |
|---|---|
| `index.html` | Page markup |
| `css/style.css` | All styles |
| `js/core.js` | Helpers and the animated background |
| `js/data.js` | Built-in content and hero portraits (the leaders' saved edits replace it) |
| `js/app.js` | Renders the site, plus the players wall, applications, leaders' panel, song and day counter |
| `js/i18n.js` | English / German / Russian translations |
| `js/main.js` | Page routing |
| `img/hero-*.jpg` | Hero portraits |
| `functions/api/[[path]].js` | Backend (Cloudflare Pages Function) |

## Cloudflare setup (one time)

1. Go to Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**. Pick the `Kindom-428` repository.
   - Project name: `kindom-428`
   - Framework preset: **None**
   - Build command: leave empty
   - Build output directory: `/`
2. Go to **Storage & Databases → KV** → **Create namespace**. Name it `K428`.
3. Open the Pages project → **Settings → Bindings** → **Add → KV namespace**.
   - Variable name: `K428`
   - Namespace: `K428`
4. Open the Pages project → **Settings → Variables and Secrets**. Add these for Production:
   - `ADMIN_USER`: the leaders' panel username
   - `ADMIN_PASS`: the leaders' panel password (type **Secret**)
   - `SESSION_SECRET`: any long random text (type **Secret**)
   - `ALLOWED_ORIGINS` (optional): another address allowed to use the backend, for example a GitHub Pages copy. Leave it unset to allow only the site itself.
5. Go to **Deployments** → **Retry deployment**, so the bindings and variables take effect.

The site will be live at `https://kindom-428.pages.dev`. Every push to `main` redeploys it.

If the site is also opened from GitHub Pages, it sends its data requests to `https://kindom-428.pages.dev/api`, which only works when that address is listed in `ALLOWED_ORIGINS`.
