import { SITE, GAMES } from "./games.js";

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const app = $("#app");
const BASE = new URL(document.baseURI).pathname.replace(/\/$/, ""); // from <base href> in index.html
const asset = (p) => (/^\/(?!\/)/.test(p || "") ? BASE + p : p);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem("sp:" + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("sp:" + k, JSON.stringify(v)); } catch {} },
};
const PAGE = navigator.connection?.saveData ? 12 : SITE.pageSize;
const FALLBACK = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400"><rect width="640" height="400" fill="#1d2140"/><circle cx="320" cy="200" r="40" fill="#474e80"/></svg>');
const hue = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);

/* ---------- game data (validated once) ---------- */
const hostOk = (u) => {
  try {
    const x = new URL(u);
    const local = x.hostname === "localhost" || x.hostname === "127.0.0.1";
    return (x.protocol === "https:" || (local && x.protocol === "http:")) && SITE.allowedHosts.includes(x.hostname);
  } catch { return false; }
};
const seen = new Set();
const all = GAMES.filter((g) => g && g.id && g.title && g.status !== "draft" && g.status !== "unpublished" && !seen.has(g.id) && seen.add(g.id))
  .map((g) => ({
    orientation: "landscape", ...g,
    categories: [].concat(g.categories ?? g.category ?? []),
    valid: hostOk(g.gameUrl),
  }));
const byId = new Map(all.map((g) => [g.id, g]));
const catCount = new Map();
all.forEach((g) => g.categories.forEach((c) => catCount.set(c, (catCount.get(c) || 0) + 1)));
const cats = [...catCount.keys()].sort();
const newest = (a, b) => (b.releaseDate || "").localeCompare(a.releaseDate || "");
const byNew = [...all].sort(newest);
const byAz = [...all].sort((a, b) => a.title.localeCompare(b.title));
const isNew = (g) => g.releaseDate && Date.now() - new Date(g.releaseDate) < 30 * 864e5;

/* ---------- favorites / recent ---------- */
let favs = store.get("favs", []), recent = store.get("recent", []);
const isFav = (id) => favs.includes(id);
function toggleFav(id) {
  favs = isFav(id) ? favs.filter((x) => x !== id) : [id, ...favs];
  store.set("favs", favs);
  document.querySelectorAll(`[data-fav="${id}"]`).forEach((b) => {
    b.setAttribute("aria-pressed", isFav(id));
    b.textContent = b.classList.contains("fav") ? (isFav(id) ? "♥" : "♡") : isFav(id) ? "♥ Saved" : "♡ Favorite";
  });
  if (location.pathname === BASE + "/favorites") route();
}
const markPlayed = (id) => { recent = [id, ...recent.filter((x) => x !== id)].slice(0, 12); store.set("recent", recent); };

/* ---------- components ---------- */
const card = (g) => `<article class="card">
  <a href="${BASE}/play/${esc(g.id)}" data-link>
    <span class="thumb"><img src="${esc(asset(g.thumbnail))}" alt="" width="320" height="200" loading="lazy" decoding="async"></span>
    <span class="meta"><b>${esc(g.title)}</b><small>${esc(g.categories[0] || "")}</small></span>
  </a>
  ${isNew(g) ? '<span class="tag">New</span>' : g.popular ? '<span class="tag">Popular</span>' : ""}
  <button class="fav" data-fav="${esc(g.id)}" aria-pressed="${isFav(g.id)}" aria-label="Favorite ${esc(g.title)}">${isFav(g.id) ? "♥" : "♡"}</button>
</article>`;
const grid = (list, msg = "No games here yet.") => (list.length ? `<div class="grid">${list.map(card).join("")}</div>` : `<div class="empty">${msg}</div>`);
const block = (title, body, link) => `<section class="block wrap"><div class="head"><h2>${title}</h2>${link ? `<a href="${link[0]}" data-link>${link[1]}</a>` : ""}</div>${body}</section>`;
const chips = (g) => `<div class="chips">${g.categories.map((c) => `<a class="chip" href="${BASE}/games?cat=${encodeURIComponent(c)}" data-link>${esc(c)}</a>`).join("")}</div>`;
const notFound = (what = "page") => { document.title = `Not found – ${SITE.name}`; app.innerHTML = `<div class="wrap prose"><h1>We couldn’t find that ${what}</h1><p>It may have been moved or isn’t published.</p><p><a class="btn gold" href="${BASE}/games" data-link>Browse all games</a></p></div>`; };

/* ---------- views ---------- */
function home() {
  document.title = `${SITE.name} – K.G.ZENON Games | Free Fictional ZENON Browser Games`;
  const feat = all.filter((g) => g.featured);
  const slides = feat.length ? feat : byNew.slice(0, 1);
  app.innerHTML = `<section class="intro wrap"><img src="${BASE}/assets/logo.webp" width="112" height="112" alt="K.G.ZENON Games logo"><div><h1>${esc(SITE.name)}</h1><p class="mut">${esc(SITE.tagline)}. Play instantly on phone or PC.</p></div></section><div id="hero"></div>
    ${recent.length ? block("Continue playing", grid(recent.map((i) => byId.get(i)).filter(Boolean).slice(0, 6))) : ""}
    ${block("Popular games", grid(all.filter((g) => g.popular).slice(0, 12)), [BASE + "/games?sort=popular", "See all"])}
    ${block("Recently added", grid(byNew.slice(0, 12)), [BASE + "/games?sort=new", "See all"])}
    ${block("Categories", catGrid())}
    ${block("More to explore", grid(byAz.slice(0, 12)), [BASE + "/games", "All games"])}`;
  if (!all.length) return void ($("#hero").innerHTML = '<div class="wrap prose"><h1>No games yet</h1><p>Add one in <code>src/games.js</code>.</p></div>');
  let i = 0;
  const paint = () => {
    const g = slides[i];
    $("#hero").innerHTML = `<section class="hero wrap"><div><h2 class="ht">${esc(g.title)}</h2><p class="d">${esc(g.description)}</p>${chips(g)}
      <div class="acts" style="margin-top:1.2rem"><a class="btn gold" href="${BASE}/play/${esc(g.id)}" data-link>Play now</a>
      <button class="btn" data-fav="${esc(g.id)}" aria-pressed="${isFav(g.id)}">${isFav(g.id) ? "♥ Saved" : "♡ Favorite"}</button></div>
      ${slides.length > 1 ? `<div class="dots" role="group" aria-label="Featured games">${slides.map((s, n) => `<button data-hero="${n}" aria-label="${esc(s.title)}" ${n === i ? 'aria-current="true"' : ""}></button>`).join("")}</div>` : ""}</div>
      <a class="frame" href="${BASE}/play/${esc(g.id)}" data-link aria-label="Play ${esc(g.title)}"><img src="${esc(asset(g.thumbnail))}" alt="" width="640" height="400" ${i === 0 ? 'fetchpriority="high"' : ""}></a></section>`;
  };
  paint();
  $("#hero").onclick = (e) => { const b = e.target.closest("[data-hero]"); if (b) { i = +b.dataset.hero; paint(); b.focus?.(); $(`[data-hero="${i}"]`)?.focus(); } };
}

const catGrid = () => cats.length ? `<div class="cats">${cats.map((c) => `<a class="cat" style="--h:${hue(c)}" href="${BASE}/games?cat=${encodeURIComponent(c)}" data-link><b>${esc(c)}</b><small>${catCount.get(c)} game${catCount.get(c) > 1 ? "s" : ""}</small></a>`).join("")}</div>` : '<div class="empty">No categories yet.</div>';

function categories() {
  document.title = `Categories – ${SITE.name}`;
  app.innerHTML = `<section class="wrap" style="padding-top:2rem"><h1>Categories</h1><div style="margin-top:1.5rem">${catGrid()}</div></section>`;
}

function gamesView() {
  document.title = `All games – ${SITE.name}`;
  const p = new URLSearchParams(location.search);
  let q = p.get("q") || "", cat = p.get("cat") || "", sort = p.get("sort") || "popular", shown = PAGE;
  app.innerHTML = `<section class="wrap" style="padding-top:2rem"><h1>All games</h1>
    <div class="filters"><input id="q" type="search" placeholder="Search games" aria-label="Search games" value="${esc(q)}">
    <select id="cat" aria-label="Category"><option value="">All categories</option>${cats.map((c) => `<option ${c === cat ? "selected" : ""}>${esc(c)}</option>`).join("")}</select>
    <select id="sort" aria-label="Sort"><option value="popular">Popular first</option><option value="new">Newest</option><option value="az">A–Z</option></select></div>
    <p id="count" class="mut" aria-live="polite"></p><div id="res" style="margin-top:.8rem"></div></section>`;
  $("#sort").value = sort;
  const paint = () => {
    const t = q.trim().toLowerCase();
    let list = (sort === "az" ? byAz : sort === "new" ? byNew : [...all].sort((a, b) => (b.popular ? 1 : 0) - (a.popular ? 1 : 0) || newest(a, b)))
      .filter((g) => (!cat || g.categories.includes(cat)) && (!t || (g.title + " " + g.description + " " + g.categories.join(" ")).toLowerCase().includes(t)));
    $("#count").textContent = `${list.length} game${list.length === 1 ? "" : "s"}`;
    $("#res").innerHTML = grid(list.slice(0, shown), "No games match. Try a different word or category.") + (list.length > shown ? `<div class="more"><button class="btn" id="more">Load more (${list.length - shown} left)</button></div>` : "");
    const ps = new URLSearchParams(); q && ps.set("q", q); cat && ps.set("cat", cat); sort !== "popular" && ps.set("sort", sort);
    history.replaceState(null, "", BASE + "/games" + (ps.size ? "?" + ps : ""));
  };
  let tm;
  $("#q").oninput = (e) => { clearTimeout(tm); tm = setTimeout(() => { q = e.target.value; shown = PAGE; paint(); }, 150); };
  $("#cat").onchange = (e) => { cat = e.target.value; shown = PAGE; paint(); };
  $("#sort").onchange = (e) => { sort = e.target.value; shown = PAGE; paint(); };
  $("#res").onclick = (e) => { if (e.target.id === "more") { shown += PAGE; paint(); } };
  paint();
}

function favoritesView() {
  document.title = `Favorites – ${SITE.name}`;
  const f = favs.map((i) => byId.get(i)).filter(Boolean), r = recent.map((i) => byId.get(i)).filter(Boolean);
  app.innerHTML = `<div class="wrap" style="padding-top:2rem"><h1>Your games</h1><p class="mut">Saved on this device only.</p></div>
    ${block("Favorites", grid(f, "Tap ♡ on any game to save it here."))}${block("Recently played", grid(r, "Games you play will show up here."))}`;
}

function info(page) {
  const N = esc(SITE.name), M = esc(SITE.contactEmail), D = "November 30, 2026";
  const mail = `<a class="chip" href="mailto:${M}">${M}</a>`;
  const T = {
    about: ["About", `<p>${N} is the home of free fictional games by K.G.ZENON Games. Every game plays right in your browser on phone, tablet or PC. There is nothing to install and no account to create.</p>
      <h2>Our games</h2>
      <p>All games on ${N} are created by K.G.ZENON Games. They are not copied or taken from other creators. Many games share common ideas (a space shooter, a puzzle, a racing game), so some of our ideas may look similar to games you have seen elsewhere, but the games here are our own work.</p>
      <h2>How it works</h2>
      <p>Games only load when you press Play, so browsing the portal uses very little data. Your favorites and recently played games are saved on your own device.</p>
      <p>New games are added regularly. Have an idea or found a problem? <a href="${BASE}/contact" data-link>Get in touch</a>.</p>`],
    contact: ["Contact", `<p>We’d love to hear from you: feedback, bug reports, game ideas, or business questions.</p>
      <p>Email: ${mail}</p>
      <p>When reporting a problem, please tell us the game name, your device and browser, and what happened. We aim to reply within a few days.</p>`],
    privacy: ["Privacy Policy", `<p class="mut">Last updated: ${D}</p>
      <p>This policy explains how ${N} (“we”, “us”), run by K.G.ZENON Games, handles information when you use this website.</p>
      <h2>What we collect</h2>
      <p>The portal does not ask you to create an account and does not ask for your name, email or any personal details to browse or play.</p>
      <h2>What stays on your device</h2>
      <p>Your favorite games and recently played games are stored in your browser’s local storage on your own device. We do not receive this list. You can remove it any time by clearing your browser’s site data.</p>
      <h2>Hosting and logs</h2>
      <p>Like most websites, our hosting provider may automatically record technical data such as IP address, browser type and pages requested, for security and to keep the site running.</p>
      <h2>Games on other addresses</h2>
      <p>Each game is hosted separately and opens on its own page. A game may store its own data (for example scores, a leaderboard or settings) and may follow its own privacy practices. Please read the notice inside a game if you share information there.</p>
      <h2>Children</h2>
      <p>Our games are made to be family friendly. The portal does not knowingly collect personal information from anyone, including children. If you believe a child has shared personal information with us, contact us and we will help remove it.</p>
      <h2>Age ratings</h2>
      <p>Some games may be intended for older players (for example 12+ or 14+). Please check a game’s age note before playing. We do not guarantee that a game is suitable for every age, and parents and guardians should decide what is right for their children.</p>
      <h2>Third parties</h2>
      <p>We do not sell personal information. If we add analytics or advertising in the future, we will update this page first.</p>
      <h2>Changes and contact</h2>
      <p>We may update this policy and will change the date above. Questions? Email ${mail}.</p>`],
    terms: ["Terms and Conditions", `<p class="mut">Last updated: ${D}</p>
      <p>By using ${N} you agree to these terms. If you do not agree, please do not use the site.</p>
      <h2>Using the site</h2>
      <p>The portal and its games are free for personal, non-commercial use. Do not copy, resell or redistribute the games, try to break or cheat the games or leaderboards, or interfere with how the site works.</p>
      <h2>Our content</h2>
      <p>The games, artwork, logos and the names ZENON and K.G.ZENON are owned by K.G.ZENON Games. They are fictional works. Any resemblance to real people, places or brands is unintentional. You may not use them without permission.</p>
      <h2>Age suitability</h2>
      <p>Most games here are made for all ages, but some games may be meant for older players in the future, such as 12+, 14+ or higher. We will try to show an age note on the game when it applies. Please check it before you play. Parents and guardians are responsible for deciding what is suitable for their children. We do not guarantee that any game is suitable for every age.</p>
      <h2>Originality and similar ideas</h2>
      <p>Our games are created by K.G.ZENON Games and are not copied from other creators. Game ideas can look similar to other games, and this is not a claim of copying.</p>
      <h2>Games and availability</h2>
      <p>Games may be changed, paused or removed at any time. We aim for a smooth experience but cannot promise the site will always be available or free of errors.</p>
      <h2>Links and other pages</h2>
      <p>Games open on their own addresses and may link elsewhere. We are not responsible for the content of other websites.</p>
      <h2>Liability</h2>
      <p>The site and games are provided “as is”, without warranties. To the extent allowed by law, we are not liable for any loss or damage from using them.</p>
      <h2>Changes and contact</h2>
      <p>We may update these terms, and continued use means you accept the new version. Questions? Email ${mail}.</p>`],
  }[page];
  document.title = `${T[0]} – ${SITE.name}`;
  app.innerHTML = `<div class="wrap prose"><h1>${T[0]}</h1>${T[1]}</div>`;
}

function play(id) {
  const g = byId.get(id);
  if (!g) return notFound("game");
  document.title = `${g.title} – Play Free | ${SITE.name}`;
  setDesc(`Play ${g.title} free in your browser. ${g.description}`.slice(0, 300));
  const asPage = (g.playMode || SITE.playMode) !== "embed";
  const [w, h] = g.aspectRatio || (g.orientation === "portrait" ? [9, 16] : [16, 9]);
  const idx = byAz.indexOf(g), prev = byAz[idx - 1], next = byAz[idx + 1];
  const rel = all.filter((x) => x !== g).map((x) => [x, x.categories.filter((c) => g.categories.includes(c)).length]).filter((p) => p[1]).sort((a, b) => b[1] - a[1]).slice(0, 8).map((p) => p[0]);
  const ctl = [].concat(g.controls || []);
  app.innerHTML = `<div class="wrap">
    <div class="ph"><a class="btn" href="${BASE}/games" data-link>← All games</a><h1>${esc(g.title)}</h1>
      <button class="btn" data-fav="${esc(g.id)}" aria-pressed="${isFav(g.id)}">${isFav(g.id) ? "♥ Saved" : "♡ Favorite"}</button>
      ${asPage ? "" : '<button class="btn" id="fs">⛶ Fullscreen</button>'}</div>
    ${g.placeholder ? '<div class="note">Sample entry: this game’s URL is a placeholder. Set the real <code>gameUrl</code> in <code>src/games.js</code> and remove <code>placeholder: true</code>.</div>' : ""}
    <div class="stagebox"><div class="stage" id="stage" style="--ar:${w} / ${h};--arn:${w / h}">
      <button class="exit" id="exit" aria-label="Exit fullscreen">✕</button>
      <div class="gate" id="gate" style="--bgimg:url('${esc(asset(g.thumbnail))}')"><h2 style="margin:0">${esc(g.title)}</h2><button class="btn gold" id="go">▶ Play</button></div>
    </div></div>
    ${!asPage && g.orientation !== "portrait" ? '<p class="hint land">Tip: turn your phone sideways or use Fullscreen.</p>' : ""}
    <div class="below"><div>
      <h2>About</h2><p>${esc(g.description)}</p>
      ${g.instructions ? `<h2>How to play</h2><p>${esc(g.instructions)}</p>` : ""}
      ${ctl.length ? `<h2>Controls</h2><ul>${ctl.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>` : ""}
    </div><div><h2>Details</h2>${chips(g)}</div></div>
    <div class="pn">${prev ? `<a class="btn" href="${BASE}/play/${esc(prev.id)}" data-link>← ${esc(prev.title)}</a>` : "<span></span>"}<a class="btn" href="${BASE}/" data-link>Home</a>${next ? `<a class="btn" href="${BASE}/play/${esc(next.id)}" data-link>${esc(next.title)} →</a>` : "<span></span>"}</div>
  </div>${rel.length ? block("Related games", grid(rel), g.categories[0] ? [`${BASE}/games?cat=${encodeURIComponent(g.categories[0])}`, `More in ${esc(g.categories[0])}`] : null) : ""}`;

  const stage = $("#stage");
  let timer;
  const clear = () => { clearTimeout(timer); stage.querySelectorAll(".layer").forEach((n) => n.remove()); };
  const fail = (msg, retry = true) => {
    clearTimeout(timer); stage.querySelector("iframe")?.remove(); clear();
    stage.insertAdjacentHTML("beforeend", `<div class="layer" role="alert"><p>${esc(msg)}</p><div class="row">${retry ? '<button class="btn gold" id="retry">Try again</button>' : ""}${g.valid && !g.placeholder ? `<a class="btn" href="${esc(g.gameUrl)}" target="_blank" rel="noopener noreferrer">Open in new tab</a>` : ""}<a class="btn" href="${BASE}/games" data-link>Other games</a></div></div>`);
    $("#retry")?.addEventListener("click", load);
  };
  function load() {
    stage.querySelector("iframe")?.remove(); clear();
    if (!g.valid) return fail("This game’s address isn’t on the approved list, so it won’t load.", false);
    if (g.placeholder) return fail("This is a sample entry. Its game URL is a placeholder, so there is nothing to play yet.", false);
    stage.insertAdjacentHTML("beforeend", `<div class="layer"><div class="spin"></div><p>Loading ${esc(g.title)}…</p></div>`);
    const f = document.createElement("iframe");
    f.title = g.title; f.src = g.gameUrl; f.scrolling = "no"; f.allowFullscreen = true;
    f.allow = "fullscreen; autoplay; gamepad; accelerometer; gyroscope";
    f.referrerPolicy = "strict-origin-when-cross-origin";
    f.setAttribute("sandbox", "allow-scripts allow-same-origin allow-popups allow-forms allow-pointer-lock allow-orientation-lock");
    f.onload = clear;
    f.onerror = () => fail("The game couldn’t be loaded.");
    stage.prepend(f);
    timer = setTimeout(() => fail("The game is taking too long. It may be offline, or it may not allow embedding."), SITE.loadTimeoutMs);
  }
  $("#go").onclick = () => {
    markPlayed(g.id);
    if (asPage && g.valid && !g.placeholder) return void location.assign(g.gameUrl); // open the game full page
    $("#gate").remove(); load();
  };

  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  const setPfs = (on) => { stage.classList.toggle("pfs", on); document.body.style.overflow = on ? "hidden" : ""; };
  const enter = async () => {
    try {
      if (stage.requestFullscreen) await stage.requestFullscreen();
      else if (stage.webkitRequestFullscreen) stage.webkitRequestFullscreen();
      else return setPfs(true);
      screen.orientation?.lock?.(g.orientation === "portrait" ? "portrait" : "landscape").catch(() => {});
    } catch { setPfs(true); }
  };
  const leave = () => { if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); setPfs(false); };
  if ($("#fs")) $("#fs").onclick = () => (fsEl() || stage.classList.contains("pfs") ? leave() : enter());
  $("#exit").onclick = leave;
  onLeave = () => { setPfs(false); if (fsEl()) leave(); };
}

/* ---------- router ---------- */
let onLeave = null;
const routes = [
  [/^\/$/, home], [/^\/games\/?$/, gamesView], [/^\/categories\/?$/, categories], [/^\/favorites\/?$/, favoritesView],
  [/^\/play\/([\w-]+)\/?$/, (m) => play(m[1])], [/^\/(about|contact|privacy|terms)\/?$/, (m) => info(m[1])],
];
const DESC = document.querySelector('meta[name="description"]')?.content || "";
const setDesc = (d) => { const m = document.querySelector('meta[name="description"]'); if (m) m.content = d; };
function route() {
  onLeave?.(); onLeave = null; setDesc(DESC);
  const full = location.pathname, path = full.slice(BASE.length) || "/";
  const hit = routes.find(([re]) => re.test(path));
  hit ? hit[1](path.match(hit[0])) : notFound();
  document.querySelectorAll(".menu nav a").forEach((a) => (a.pathname.replace(/\/$/, "") === full.replace(/\/$/, "") || (a.pathname === BASE + "/games" && path.startsWith("/play")) ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  $("#menu").classList.remove("open"); $("#burger").setAttribute("aria-expanded", "false");
}
function go(url) { history.pushState(null, "", url); route(); window.scrollTo(0, 0); }

document.addEventListener("click", (e) => {
  const fav = e.target.closest("[data-fav]");
  if (fav) return toggleFav(fav.dataset.fav);
  const a = e.target.closest("a[data-link]");
  if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); go(a.pathname + a.search); }
});
document.addEventListener("error", (e) => { const i = e.target; if (i.tagName === "IMG" && i.src !== FALLBACK) i.src = FALLBACK; }, true);
window.addEventListener("popstate", route);
$("#search").onsubmit = (e) => { e.preventDefault(); const q = new FormData(e.target).get("q").trim(); go(BASE + "/games" + (q ? "?q=" + encodeURIComponent(q) : "")); };
$("#burger").onclick = () => { const o = $("#menu").classList.toggle("open"); $("#burger").setAttribute("aria-expanded", o); };
$("#brand").textContent = SITE.name;
$("#copy").textContent = `© ${new Date().getFullYear()} ${SITE.name}. All rights reserved.`;
route();
