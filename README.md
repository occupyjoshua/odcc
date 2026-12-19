# Open Door Community Church (`odcc.la`)

Clean, self-contained static rebuild of `https://www.odcc.la/` with zero CMS/Church Plant Media dependencies and zero npm packages.

## Quick start

```bash
npm run build      # builds static files into dist/
npm run serve      # preview locally at http://localhost:8080
```

## Editing content

- **Site info, nav, hero slides, recurring events, leaders:** `src/data/site.json`
- **Sermons (Spotify embeds, scripture, dates, series):** `src/data/sermons.json` (add a new object at the top and run `npm run build` — it updates the homepage spotlight, `/sermons/`, the series page, search index, and sitemap automatically)
- **Page copy:** `src/pages/*.html`
- **Styling & scripts:** `src/assets/css/styles.css`, `src/assets/js/main.js`
- **Images, PDFs, self-hosted fonts:** `src/assets/`

## Hosting / Deployment

`dist/` is pure static HTML, CSS, JS, images, fonts, and PDFs. Deploy it anywhere:

- **Cloudflare Pages:** Connect the repo, build command `node build.mjs`, output directory `dist`.
- **Netlify:** Build command `node build.mjs`, publish directory `dist`.
- **Vercel / GitHub Pages / any static web server:** Serve `dist/`.

## Notes

- All images, Westminster Confession/Catechism PDFs, and web fonts (`DM Serif Text` + `DM Sans`) are self-hosted in `dist/assets/`.
- Online giving uses the existing Subsplash embed (`wallet.subsplash.com/ui/embed/TQQ443/`).
- Sermons use the existing Spotify episode embeds (`open.spotify.com/embed/episode/...`).
- Legacy CPM event and sermon URLs (`/community1/event/...`, `/sermons/sermon/...`) are preserved so existing links don't break.
