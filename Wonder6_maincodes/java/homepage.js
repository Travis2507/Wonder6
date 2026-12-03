"use strict";

const $ = id => document.getElementById(id);
const nav = $("nav"), main = $("main"), search = $("search"), dlg = $("dlg"), burger = $("burger");

const BD = typeof BACKDROPS !== "undefined" ? BACKDROPS : {};

const FILMS = [];
RAW.split("\n").filter(Boolean).forEach(line => {
  const [genre, type, list] = line.split("|");
  list.replace("Steins;Gate", "Steins§Gate").split(";").forEach(item => {
    const cut = item.lastIndexOf(":");
    FILMS.push({
      id: FILMS.length,
      title: item.slice(0, cut).replace("§", ";"),
      year: +item.slice(cut + 1),
      genre, type,
      mood: MOOD[genre],
      ongoing: ONGOING.includes(item.slice(0, cut).replace("§", ";"))
    });
  });
});

const byTitle = t => FILMS.find(f => f.title === t);
const pickList = names => names.map(byTitle).filter(Boolean);

const TOP  = pickList(["Inception","The Dark Knight","Parasite","Interstellar","Dune","Oppenheimer","Spirited Away","The Matrix","Breaking Bad","Get Out"]);
const GEMS = pickList(["Prisoners","It Follows","Past Lives","Pan's Labyrinth","Before Sunrise","Ex Machina","Zodiac","Shaun of the Dead","Princess Mononoke","Free Solo","Moonlight","Heat"]);
const HERO = pickList(["Dune","Oppenheimer","Spirited Away","Mad Max: Fury Road","The Last of Us","Parasite"]);

const GENRES = [...new Set(FILMS.map(f => f.genre))];
const TYPES  = [...new Set(FILMS.map(f => f.type))];
const MOODS  = [...new Set(Object.values(MOOD))];
const MENU   = ["Home", "Watchlist", "Genre", "Types", "Updated", "Added"];

const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
  set(key, val)      { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }
};
let view = "Home", heroIdx = 0, heroTimer = null;
let filters = {};                       
let watchlist = store.get("wl", []);
let logs = store.get("logs", {});     

const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const hue = s => [...s].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 360;
const fallbackBg = f => `linear-gradient(150deg,hsl(${hue(f.title)},45%,30%),hsl(${(hue(f.title) + 60) % 360},50%,12%))`;
const desc = f => esc(DESC[f.title] || "");

function card(f, rank = 0) {
  const url = POSTERS[f.title];
  return `<button class="card" data-detail="${f.id}">
    <div class="poster" style="background:${fallbackBg(f)}">
      ${url ? `<img src="${esc(url)}" alt="" loading="lazy">` : ""}
      ${rank ? `<div class="badge">TOP ${String(rank).padStart(2, "0")}</div>` : ""}
      ${url ? "" : `<span>${esc(f.title)}</span>`}
    </div>
    <small>${esc(f.title)} · ${f.year}</small>
  </button>`;
}

const row = (title, list, ranked) =>
  list.length ? `<h2>${title}</h2><div class="row">${list.map((f, i) => card(f, ranked ? i + 1 : 0)).join("")}</div>` : "";

const grid = (title, list, emptyMsg = "Nothing here yet.") =>
  `<h2>${title}</h2>${list.length ? `<div class="grid">${list.map(f => card(f)).join("")}</div>` : `<div class="empty">${emptyMsg}</div>`}`;

const chips = (key, options) =>
  `<div class="chips">${options.map(o =>
    `<button class="chip ${filters[key] === o ? "on" : ""}" data-filter="${key}" data-value="${esc(o)}">${esc(o)}</button>`).join("")}</div>`;

function heroHTML() {
  const f = HERO[heroIdx], bg = BD[f.title] || POSTERS[f.title];
  return `<div class="hero" id="hero" style="background-image:${fallbackBg(f)}">
    ${bg ? `<div class="hero-bg" style="background-image:url('${esc(bg)}')"></div>` : ""}
    <div class="hero-text">
      <div class="tag">TRENDING THIS WEEK</div>
      <h1>${esc(f.title)}</h1>
      <div class="meta">${f.year} · ${f.type.toUpperCase()} · ${f.genre.toUpperCase()}</div>
      <p>${desc(f)}</p>
      <button class="btn" data-detail="${f.id}">Details</button>
    </div>
    <div class="dots">
      <button data-hero="-1" aria-label="Previous">&lt;</button>
      ${HERO.map((_, i) => `<b class="${i === heroIdx ? "on" : ""}" data-hero-to="${i}"></b>`).join("")}
      <button data-hero="1" aria-label="Next">&gt;</button>
    </div>
  </div>`;
}

function updateHero() {
  const el = $("hero");
  if (el) el.outerHTML = heroHTML();
}
function stepHero(d) { heroIdx = (heroIdx + d + HERO.length) % HERO.length; updateHero(); }

const moodRow = () => {
  const list = FILMS.filter(f => f.type === "Movie" && (!filters.mood || f.mood === filters.mood));
  return `<h2>Movie by mood</h2>${chips("mood", MOODS)}
    <div class="row">${list.slice(0, filters.mood ? 40 : 12).map(f => card(f)).join("")}</div>`;
};

const matches = f => (!filters.genre || f.genre === filters.genre) && (!filters.type || f.type === filters.type) && (!filters.mood || f.mood === filters.mood);
const PAD = `<div class="pad"></div>`;

const VIEWS = {
  Home:      () => heroHTML() + row("Top 10 this week", TOP, true) + moodRow() + row("Hidden gems", GEMS),
  Watchlist: () => PAD + grid("Your watchlist", watchlist.map(i => FILMS[i]), "Open any title and tap + Watchlist."),
  Genre:     () => PAD + `<h2>Genre</h2>${chips("genre", GENRES)}` + (filters.genre ? grid(filters.genre, FILMS.filter(f => f.genre === filters.genre)) : `<div class="empty">Pick a genre, or search for any title.</div>`),
  Types:     () => PAD + `<h2>Types</h2>${chips("type", TYPES)}` + (filters.type ? grid(filters.type, FILMS.filter(f => f.type === filters.type)) : `<div class="empty">Pick a type, or search for any title.</div>`),
  Updated:   () => PAD + grid("Recently updated", [...FILMS].sort((a, b) => b.year - a.year).slice(0, 12)),
  Added:     () => PAD + grid("Recently added", [...FILMS].reverse().slice(0, 12)),
  Filter:    () => PAD + `<h2>Filter</h2>${chips("genre", GENRES)}${chips("type", TYPES)}${chips("mood", MOODS)}` +
                   (filters.genre || filters.type || filters.mood ? grid("Matches", FILMS.filter(matches)) : `<div class="empty">Pick a filter, or search for any title.</div>`)
};

function render() {
  clearInterval(heroTimer);
  nav.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.go === view));
  const q = search.value.trim().toLowerCase();
  if (q) {
    const hits = FILMS.filter(f => [f.title, f.genre, f.type].some(s => s.toLowerCase().includes(q)));
    main.innerHTML = PAD + grid(`Results for “${esc(q)}”`, hits, "No titles match your search.");
    return;
  }
  main.innerHTML = VIEWS[view]();
  if (view === "Home") heroTimer = setInterval(() => stepHero(1), 6000);
}

function go(v) {
  if (v === "Updated") { location.href = "updated.html"; return; }
  view = v; filters = {}; search.value = "";
  setNav(false); render(); scrollTo(0, 0);
}
function setNav(open) {
  nav.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open);
}

const starsHTML = (n, id) =>
  `<div class="stars">${[1, 2, 3, 4, 5].map(i => `<button class="${i <= n ? "on" : ""}" data-rate="${id}:${i}" aria-label="${i} star${i > 1 ? "s" : ""}">★</button>`).join("")}</div>`;

function detail(id) {
  const f = FILMS[id], log = logs[id] || {}, inList = watchlist.includes(id);
  dlg.innerHTML = `
    <h2>${esc(f.title)}</h2>
    <div class="meta">${f.year} · ${esc(f.type)} · ${esc(f.genre)} · ${esc(f.mood)}</div>
    <p class="desc">${desc(f)}</p>
    ${starsHTML(log.r || 0, id)}
    <textarea id="review" rows="3" placeholder="Write a review...">${esc(log.rv || "")}</textarea>
    <div class="actions">
      <button class="btn" data-wl="${id}">${inList ? "Remove from watchlist" : "+ Watchlist"}</button>
      <button class="btn" data-save="${id}">Save log</button>
      <button class="btn" data-close>Close</button>
    </div>`;
  if (!dlg.open) dlg.showModal();
}

function openLog() {
  dlg.innerHTML = `
    <h2>Log a film</h2>
    <input id="logTitle" list="titles" placeholder="Title" autocomplete="off">
    <datalist id="titles">${FILMS.map(f => `<option value="${esc(f.title)}">`).join("")}</datalist>
    <div class="actions">
      <button class="btn" data-continue>Continue</button>
      <button class="btn" data-close>Cancel</button>
    </div>`;
  dlg.showModal();
}

document.addEventListener("click", e => {
  const t = e.target.closest("[data-detail],[data-go],[data-filter],[data-hero],[data-hero-to],[data-rate],[data-wl],[data-save],[data-close],[data-continue]");
  if (!t) { if (!e.target.closest("nav,#burger")) setNav(false); return; }
  const d = t.dataset;

  if ("detail" in d)  return detail(+d.detail);
  if ("go" in d)      return go(d.go);
  if ("filter" in d) {
    filters[d.filter] = filters[d.filter] === d.value ? null : d.value;
    const y = scrollY; render(); scrollTo(0, y); return;
  }
  if ("hero" in d)    { stepHero(+d.hero); clearInterval(heroTimer); return; }
  if ("heroTo" in d)  { heroIdx = +d.heroTo; updateHero(); return; }
  if ("rate" in d) {
    const [id, n] = d.rate.split(":").map(Number);
    logs[id] = { ...logs[id], r: n, d: logs[id]?.d || new Date().toISOString().slice(0, 10) };
    store.set("logs", logs); return detail(id);
  }
  if ("wl" in d) {
    const id = +d.wl;
    watchlist = watchlist.includes(id) ? watchlist.filter(x => x !== id) : [...watchlist, id];
    store.set("wl", watchlist); detail(id); if (view === "Watchlist") render(); return;
  }
  if ("save" in d) {
    const id = +d.save;
    logs[id] = { ...logs[id], rv: $("review").value, d: new Date().toISOString().slice(0, 10) };
    store.set("logs", logs); return dlg.close();
  }
  if ("close" in d)   return dlg.close();
  if ("continue" in d) {
    const input = $("logTitle"), f = byTitle(input.value.trim());
    return f ? detail(f.id) : input.classList.add("bad");
  }
});

search.addEventListener("input", render);
burger.addEventListener("click", () => setNav(!nav.classList.contains("open")));
$("logBtn").addEventListener("click", openLog);
dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });   // click backdrop to close
document.addEventListener("error", e => { if (e.target.tagName === "IMG") e.target.remove(); }, true); // broken posters fall back to gradient

nav.innerHTML = MENU.map(m => `<button data-go="${m}">${m}</button>`).join("") +
  `<div class="me"><div class="av">${PROFILE.avatar ? `<img src="${esc(PROFILE.avatar)}" alt="">` : esc(PROFILE.name[0])}</div>
   <div><b>${esc(PROFILE.name)}</b><small>${esc(PROFILE.handle)}</small></div><span>•••</span></div>`;
const params = new URLSearchParams(location.search);
const wantView = params.get("view"), wantQ = params.get("q");
if (wantView && VIEWS[wantView]) view = wantView;
if (wantQ) search.value = wantQ;
render();
