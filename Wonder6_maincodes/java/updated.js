"use strict";

const $ = id => document.getElementById(id);
const nav = $("nav"), main = $("main"), search = $("search"), dlg = $("dlg"), burger = $("burger");

const FILMS = [];
RAW.split("\n").filter(Boolean).forEach(line => {
  const [genre, type, list] = line.split("|");
  list.replace("Steins;Gate", "Steins§Gate").split(";").forEach(item => {
    const cut = item.lastIndexOf(":");
    FILMS.push({ id: FILMS.length, title: item.slice(0, cut).replace("§", ";"), year: +item.slice(cut + 1), genre, type, mood: MOOD[genre] });
  });
});
const byTitle = t => FILMS.find(f => f.title === t);

const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
  set(key, val)      { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }
};
let logs = store.get("logs", {});        
let watchlist = store.get("wl", []);
const today = () => new Date().toISOString().slice(0, 10);

// Older ratings/reviews were saved without a date, so the chart ignored them.
// Give them today's date once so they count.
{
  let fixed = false;
  Object.values(logs).forEach(l => { if (!l.d && (l.r || l.rv)) { l.d = today(); fixed = true; } });
  if (fixed) store.set("logs", logs);
}

const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const hue = s => [...s].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 360;
const fallbackBg = f => `linear-gradient(150deg,hsl(${hue(f.title)},45%,30%),hsl(${(hue(f.title) + 60) % 360},50%,12%))`;

function card(f) {
  const url = POSTERS[f.title];
  return `<button class="card" data-detail="${f.id}">
    <div class="poster" style="background:${fallbackBg(f)}">${url ? `<img src="${esc(url)}" alt="" loading="lazy">` : `<span>${esc(f.title)}</span>`}</div>
    <small>${esc(f.title)} · ${f.year}</small></button>`;
}

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const COLORS = ["#ff8f4a","#ffd95a","#4ea62a","#4f86ff","#ff6b81","#9b6bff","#2ec4b6","#ff5c3a","#c0d84a","#e86bd8","#5ad1ff","#b08968"];
const reviewed = () => Object.entries(logs).filter(([, l]) => l.d && (l.r || l.rv));

function pieHTML() {
  const year = new Date().getFullYear(), counts = Array(12).fill(0);
  reviewed().forEach(([, l]) => { if (l.d.startsWith(year)) counts[+l.d.slice(5, 7) - 1]++; });
  const total = counts.reduce((a, b) => a + b, 0);
  if (!total) return `<svg class="pie" viewBox="0 0 420 300" role="img" aria-label="No reviews yet in ${year}">
      <circle cx="210" cy="150" r="105" fill="#2a2a2a"/>
      <text x="210" y="146" text-anchor="middle" class="pie-label" style="font-size:13px">NO REVIEWS YET</text>
      <text x="210" y="166" text-anchor="middle" style="fill:#9aa;font-size:11px">Rate a film to fill this chart</text></svg>
    <p class="pie-total">0 films reviewed in ${year}</p>`;

  const cx = 210, cy = 150, r = 105;
  let angle = -Math.PI / 2, out = "";
  counts.forEach((n, m) => {
    if (!n) return;
    const frac = n / total, a0 = angle, a1 = angle + frac * 2 * Math.PI, mid = (a0 + a1) / 2;
    angle = a1;
    const tip = `<title>${MONTHS[m]}: ${n} film${n > 1 ? "s" : ""}</title>`;
    out += frac === 1
      ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${COLORS[m]}">${tip}</circle>`
      : `<path d="M${cx} ${cy}L${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)}A${r} ${r} 0 ${frac > .5 ? 1 : 0} 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)}Z" fill="${COLORS[m]}">${tip}</path>`;
    const lx = cx + (r + 14) * Math.cos(mid), ly = cy + (r + 14) * Math.sin(mid), cos = Math.cos(mid);
    out += `<text x="${lx}" y="${ly}" text-anchor="${Math.abs(cos) < .25 ? "middle" : cos > 0 ? "start" : "end"}" class="pie-label"><tspan x="${lx}">${MONTHS[m].toUpperCase()}</tspan><tspan x="${lx}" dy="11">${(frac * 100).toFixed(1)}%</tspan></text>`;
  });
  return `<svg class="pie" viewBox="0 0 420 300" role="img" aria-label="Films reviewed per month in ${year}">${out}</svg>
    <p class="pie-total">${total} film${total > 1 ? "s" : ""} reviewed in ${year}</p>`;
}

function render() {
  const list = reviewed().sort((a, b) => b[1].d.localeCompare(a[1].d)).map(([id]) => FILMS[+id]).filter(Boolean);
  main.innerHTML = `<div class="pad"></div><div class="panel">
    <h2>Yearly goal</h2>${pieHTML()}
    <h2>Reviews</h2>
    ${list.length ? `<div class="row">${list.map(card).join("")}</div>` : `<div class="empty">Films you review will appear here.</div>`}
  </div>`;
}

const starsHTML = (n, id) => `<div class="stars">${[1, 2, 3, 4, 5].map(i =>
  `<button class="${i <= n ? "on" : ""}" data-rate="${id}:${i}" aria-label="${i} star${i > 1 ? "s" : ""}">★</button>`).join("")}</div>`;

function detail(id) {
  const f = FILMS[id], log = logs[id] || {}, inList = watchlist.includes(id);
  dlg.innerHTML = `
    <h2>${esc(f.title)}</h2>
    <div class="meta">${f.year} · ${esc(f.type)} · ${esc(f.genre)} · ${esc(f.mood)}</div>
    <p class="desc">${esc(DESC[f.title] || "")}</p>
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
    <div class="actions"><button class="btn" data-continue>Continue</button><button class="btn" data-close>Cancel</button></div>`;
  dlg.showModal();
}

const setNav = open => { nav.classList.toggle("open", open); burger.setAttribute("aria-expanded", open); };

document.addEventListener("click", e => {
  const t = e.target.closest("[data-detail],[data-href],[data-rate],[data-wl],[data-save],[data-close],[data-continue]");
  if (!t) { if (!e.target.closest("nav,#burger")) setNav(false); return; }
  const d = t.dataset;
  if ("detail" in d) return detail(+d.detail);
  if ("href" in d)   { location.href = d.href; return; }
  if ("rate" in d) {                       
    const [id, n] = d.rate.split(":").map(Number);
    logs[id] = { ...logs[id], r: n, d: logs[id]?.d || today() };
    store.set("logs", logs); render(); return detail(id);
  }
  if ("wl" in d) {
    const id = +d.wl;
    watchlist = watchlist.includes(id) ? watchlist.filter(x => x !== id) : [...watchlist, id];
    store.set("wl", watchlist); return detail(id);
  }
  if ("save" in d) {
    const id = +d.save;
    logs[id] = { ...logs[id], rv: $("review").value, d: logs[id]?.d || today() };
    store.set("logs", logs); render(); return dlg.close();
  }
  if ("close" in d) return dlg.close();
  if ("continue" in d) {
    const input = $("logTitle"), f = byTitle(input.value.trim());
    return f ? detail(f.id) : input.classList.add("bad");
  }
});

burger.addEventListener("click", () => setNav(!nav.classList.contains("open")));
$("logBtn").addEventListener("click", openLog);
$("filterBtn").addEventListener("click", () => { location.href = "homepage.html?view=Filter"; });
search.addEventListener("keydown", e => { if (e.key === "Enter" && search.value.trim()) location.href = "homepage.html?q=" + encodeURIComponent(search.value.trim()); });
dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
document.addEventListener("error", e => { if (e.target.tagName === "IMG") e.target.remove(); }, true);

const PAGES = { Home: "homepage.html", Watchlist: "homepage.html?view=Watchlist", Genre: "homepage.html?view=Genre", Types: "homepage.html?view=Types", Updated: "updated.html", Added: "homepage.html?view=Added" };
nav.innerHTML = Object.entries(PAGES).map(([name, href]) => `<button class="${name === "Updated" ? "on" : ""}" data-href="${href}">${name}</button>`).join("") +
  `<div class="me"><div class="av">${PROFILE.avatar ? `<img src="${esc(PROFILE.avatar)}" alt="">` : esc(PROFILE.name[0])}</div>
   <div><b>${esc(PROFILE.name)}</b><small>${esc(PROFILE.handle)}</small></div><span>•••</span></div>`;
render();
