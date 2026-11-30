# Stardust Play – gaming portal

Zero-dependency static site (plain ES modules, ~15 KB of JS+CSS). No build step, no npm install.
Games are never bundled: each runs from its own URL inside an iframe that only loads after the visitor presses Play.

## Structure
```
index.html        shell (header, footer, #app)
src/games.js      SITE settings + the game list  <-- the only file you edit day to day
src/app.js        router, pages, player, favorites, recently played
src/style.css     theme
assets/thumbs/    thumbnails (16:10, WebP/AVIF recommended, ~640x400)
_redirects  vercel.json  _headers   host configs (SPA routing, CSP, caching)
```

## Run locally
Routes like `/play/train-track` need a server that falls back to `index.html`:
`npx serve -s .` (or `npx http-server -P http://localhost:8080?` / any static host).
For local game testing, add your local host to `allowedHosts` (`localhost` is already there).

## Add a game
Copy an object in `src/games.js`, set `id`, `title`, `description`, `thumbnail`, `gameUrl`, `categories`,
and optionally `featured`, `popular`, `releaseDate`, `orientation` (`landscape`/`portrait`), `aspectRatio: [w,h]`,
`instructions`, `controls`. Use `status: "draft"` to hide it. Remove `placeholder: true` once the URL is real.
It appears automatically in Popular, Recently added, categories, search, all-games, related and prev/next.

## Replace the placeholders
The 3 sample games use `https://games.mysite.com/...` URLs and generated placeholder thumbnails.
The player says so instead of pretending they run. Edit `SITE` (name, `allowedHosts`, contact email) in `src/games.js`,
and the domain inside `_headers`.

## Connect your main website
Make the Gaming button a normal link: `<a href="https://play.mysite.com">Gaming</a>`.

## Host the portal (independent of the main site)
Upload the folder to Cloudflare Pages, Netlify, or Vercel (publish directory = project root, no build command).
Add custom domain `play.mysite.com` (a CNAME to the host's target). `_redirects`/`vercel.json` give SPA routing.
Check that `/play/train-track` works on a direct visit/refresh.

## Host the games
Each game is a static folder on its own host/path, e.g. `games.mysite.com/train-track/index.html` (CNAME `games` to the host).
Use relative asset paths inside each game and HTTPS.

## How embedding works / allow it
The portal creates `<iframe src=gameUrl>` only on the play page. The **game host** must permit your portal:
- Send `Content-Security-Policy: frame-ancestors https://play.mysite.com`
- Do **not** send `X-Frame-Options: DENY` or `SAMEORIGIN` (frame-ancestors supersedes it; if you must keep it, use CSP only).

Netlify/Cloudflare `_headers` for the games host:
```
/*
  Content-Security-Policy: frame-ancestors https://play.mysite.com
```
Nginx: `add_header Content-Security-Policy "frame-ancestors https://play.mysite.com" always;`
The portal never tries to bypass a blocked frame. Browsers don't reliably report this block, so the player
also shows an error + retry + "Open in new tab" after `loadTimeoutMs`.
Keep games on a different origin (subdomain is fine) from the portal; the iframe sandbox allows same-origin for the *game's* origin only.

## Test the whole system
1. Home loads, cards show thumbnails, hero arrows/dots work, no horizontal scroll at 360 px.
2. `/games`: search, category filter, sort, Load more (add 30 dummy entries to try it).
3. `/play/<id>`: Play → loader → game. Try fullscreen on phone + desktop; portrait game stays portrait.
4. Break a URL on purpose: you should see the error panel. `/play/nope` shows "not found".
5. Favorite a game, refresh: still saved. Check `/favorites`.
6. Network tab on home: no iframe or game requests; thumbnails load only as you scroll.
