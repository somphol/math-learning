// Math Atlas v2 — editorial single-page explorer over ../topics.json
// Zero build. No dependencies. All state in the URL + localStorage.

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = (n) => n == null ? null : n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, "") + "M"
  : n >= 1e3 ? Math.round(n / 1e3) + "K" : String(n);

const LS_KEY = "ma-watchlist";
const SAMPLE = [{
  id: "sample", topic: "Sample — trigonometry as one idea", domain: "Foundations", level: "school",
  prereqs: "right triangles", start: "Lemma — All of Trigonometry Is One Spinning Circle",
  gap: "Sample data: shows the circle, never shows anyone who needs it.", our_angle: "Sample.",
  candidates: [{ url: "https://www.youtube.com/watch?v=wgNLxPpWz5M", channel: "Lemma", title: "All of Trigonometry Is One Spinning Circle", views: 821074, views_on: "2026-11-27", mins: 6, approach: "", why: "Sample: the cleanest compression in the field.", misses: "Sample: no job, no instrument." }]
}];

let DATA = [];
let state = { q: "", domain: "", level: "", sort: "curated" };
let watch = new Set();

const videoId = (url) => {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) return u.pathname.slice(1) || null;
    const v = u.searchParams.get("v");
    if (v) return v;
    const m = u.pathname.match(/\/(?:embed|shorts|live)\/([\w-]{6,})/);
    return m ? m[1] : null;
  } catch { return null; }
};

// ---------- watchlist ----------
function loadWatch() {
  try { watch = new Set(JSON.parse(localStorage.getItem(LS_KEY) || "[]")); } catch { watch = new Set(); }
}
function saveWatch() {
  try { localStorage.setItem(LS_KEY, JSON.stringify([...watch])); } catch {}
  paintWatchCounts();
}
function allCandidates() {
  return DATA.flatMap(t => t.candidates.map(c => ({ ...c, topic: t.topic, domain: t.domain })));
}
function watchedItems() {
  const all = allCandidates();
  return [...watch].map(url => all.find(c => c.url === url)).filter(Boolean);
}
function paintWatchCounts() {
  const n = watchedItems().length;
  $("#watchCount").textContent = `[${n}]`;
  $("#drawerCount").textContent = `[${n}]`;
  $$("[data-save]").forEach(b => {
    const on = watch.has(b.dataset.save);
    b.textContent = on ? "✓ In watchlist" : "+ Add to watchlist";
    b.setAttribute("aria-pressed", String(on));
  });
}
function renderDrawer() {
  const items = watchedItems();
  const body = $("#drawerBody");
  if (!items.length) {
    body.innerHTML = `<p class="text-sm leading-relaxed" style="color:var(--dim)">Nothing saved yet. Use <em>+ Add to watchlist</em> on any card, or load a learning path.</p>`;
    return;
  }
  body.innerHTML = items.map(c => `
    <div class="border-b py-4 first:pt-0" style="border-color:var(--line)">
      <p class="mono" style="color:var(--amber)">${esc(c.domain || "")}</p>
      <p class="mt-1 text-sm font-medium leading-snug">${esc(c.title)}</p>
      <p class="mt-0.5 text-xs" style="color:var(--muted)">${esc(c.channel)}${c.mins ? ` · ${c.mins} min` : ""}</p>
      <div class="mt-2 flex gap-3 text-xs">
        ${c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer" class="underline underline-offset-4" style="color:var(--amber)">Watch ↗</a>` : ""}
        <button class="underline underline-offset-4" style="color:var(--dim)" data-remove="${esc(c.url)}">Remove</button>
      </div>
    </div>`).join("");
}

// ---------- cards ----------
function thumb(url) {
  const id = videoId(url);
  if (!id) return `<div class="thumb flex items-center justify-center" style="background:var(--panel-2)"><span class="mono" style="color:var(--muted)">no preview</span></div>`;
  return `<img class="thumb w-full" src="https://i.ytimg.com/vi/${esc(id)}/hqdefault.jpg" alt="" loading="lazy" onerror="this.remove()">`;
}

function card(t) {
  const c = t.candidates[0] || {};
  const count = t.candidates.length;
  const measured = c.views != null
    ? `${fmt(c.views)} views · ${esc(c.views_on)}`
    : `<span style="color:var(--amber)">not measured</span>`;
  const extra = count > 1 ? `<span class="chip" style="margin-left:.4rem">+${count - 1} more</span>` : "";
  return `
  <article id="${esc(t.id)}" data-card class="card overflow-hidden p-0">
    <div class="relative">
      ${thumb(c.url)}
      <span class="mono absolute left-3 top-3 px-2 py-1" style="background:rgba(15,17,21,.82);color:var(--amber)">${esc(t.domain || "")}</span>
    </div>
    <div class="p-5">
      <h3 class="display text-2xl leading-tight"><a href="#${esc(t.id)}" class="hover:opacity-80">${esc(t.topic)}</a></h3>
      <p class="mono mt-2" style="color:var(--muted)">${esc(t.level || "")}${t.prereqs ? ` · assumes ${esc(t.prereqs)}` : ""}</p>

      <div class="mt-4">
        <p class="mono" style="color:var(--amber)">Why it earns a place</p>
        <p class="mt-1 text-sm leading-relaxed">${esc(c.why || "")}</p>
        <p class="mono mt-1.5" style="color:var(--muted)">${esc(c.channel || "")} · ${measured}${c.mins ? ` · ${c.mins} min` : ""} ${extra}</p>
      </div>

      <div class="gap-box mt-4 px-3 py-2">
        <p class="mono" style="color:var(--amber)">The gap it leaves open</p>
        <p class="mt-1 text-sm leading-relaxed">${esc(c.misses || t.gap || "")}</p>
      </div>

      <div class="mt-5 flex flex-wrap gap-2">
        ${c.url ? `<a class="btn btn-primary" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a>`
                : `<span class="btn" style="color:var(--muted)">no link recorded</span>`}
        <button class="btn" data-save="${esc(c.url || "")}">+ Add to watchlist</button>
      </div>
    </div>
  </article>`;
}

function matches(t) {
  const term = state.q.trim().toLowerCase();
  if (state.domain && t.domain !== state.domain) return false;
  if (state.level && (t.level || "") !== state.level) return false;
  if (!term) return true;
  const hay = [t.topic, t.gap, t.our_angle, t.prereqs, t.domain, t.level, t.start,
    ...t.candidates.flatMap(c => [c.channel, c.title, c.why, c.misses])].join(" ").toLowerCase();
  return hay.includes(term);
}

function sortList(list) {
  if (state.sort === "az") return [...list].sort((a, b) => a.topic.localeCompare(b.topic));
  if (state.sort === "views") return [...list].sort((a, b) => (b.candidates[0]?.views ?? -1) - (a.candidates[0]?.views ?? -1));
  return list;
}

function render() {
  const list = sortList(DATA.filter(matches));
  $("#grid").innerHTML = list.map(card).join("");
  $("#count").textContent = `${list.length} of ${DATA.length} topics`;
  $("#empty").classList.toggle("hidden", list.length > 0);
  if (!list.length) $("#empty").innerHTML = `Nothing matches${state.q ? ` “${esc(state.q)}”` : ""}. The atlas holds ${DATA.length} topics and ${DATA.reduce((n, t) => n + t.candidates.length, 0)} videos — try a creator, or reset the filters.`;
  paintWatchCounts();
  renderDrawer();
}

function renderStats() {
  const domains = new Set(DATA.map(t => t.domain).filter(Boolean));
  const videos = DATA.reduce((n, t) => n + t.candidates.length, 0);
  const measured = DATA.reduce((n, t) => n + t.candidates.filter(c => c.views != null).length, 0);
  const cell = (label, value) => `<div><p class="mono" style="color:var(--muted)">${label}</p><p class="display mt-1 text-3xl">${value}</p></div>`;
  $("#statStrip").innerHTML = cell("Domains", domains.size) + cell("Topics", DATA.length) + cell("Format", "Video + Gap") + cell("Data", `${measured}/${videos} measured`);
  $("#philStats").innerHTML = [
    ["0", "videos ranked by view count"],
    ["100%", "of cards state a gap"],
    [String(DATA.length), "topics, hand-checked"]
  ].map(([n, l]) => `<div><p class="display text-4xl" style="color:var(--amber)">${n}</p><p class="mt-1 text-sm" style="color:var(--dim)">${l}</p></div>`).join("");
}

function renderFilters() {
  const domains = [...new Set(DATA.map(t => t.domain).filter(Boolean))].sort();
  const levels = [...new Set(DATA.map(t => t.level).filter(Boolean))].sort();
  $("#domain").innerHTML = `<option value="">All domains</option>` + domains.map(d => `<option>${esc(d)}</option>`).join("");
  $("#level").innerHTML = `<option value="">All levels</option>` + levels.map(l => `<option>${esc(l)}</option>`).join("");
}

function renderPaths() {
  const pick = (ids) => ids.map(id => DATA.find(t => t.id === id)).filter(Boolean);
  const paths = [
    { name: "Linear Algebra Foundations", blurb: "Vectors, then transformation, then the ideas that only make sense afterwards.", ids: ["linear-algebra-intuition"] },
    { name: "Calculus to Optimisation", blurb: "The derivative as a paradox, then the machine that learns by following it downhill.", ids: ["derivative-as-limit", "gradient-descent"] },
    { name: "Probability & Information", blurb: "Updating a belief, then the transform that takes a signal apart.", ids: ["bayes-updating", "fourier-decompose"] }
  ];
  $("#pathsGrid").innerHTML = paths.map(p => {
    const topics = pick(p.ids);
    const n = topics.reduce((k, t) => k + t.candidates.length, 0);
    return `<article class="card p-5">
      <p class="mono" style="color:var(--amber)">${topics.length} topics · ${n} videos</p>
      <h3 class="display mt-2 text-2xl leading-tight">${esc(p.name)}</h3>
      <p class="mt-2 text-sm leading-relaxed" style="color:var(--dim)">${esc(p.blurb)}</p>
      <ol class="mt-4 space-y-1 text-sm">${topics.map(t => `<li>· <a class="underline underline-offset-4 hover:opacity-80" href="#${esc(t.id)}" style="color:var(--ink)">${esc(t.topic)}</a></li>`).join("")}</ol>
      <button class="btn mt-5" data-path='${esc(JSON.stringify(topics.flatMap(t => t.candidates.map(c => c.url)).filter(Boolean)))}'>Load path into watchlist</button>
    </article>`;
  }).join("");
}

// ---------- drawer ----------
function setDrawer(open) {
  $("#drawer").dataset.open = String(open);
  $("#scrim").dataset.open = String(open);
  $("#drawer").setAttribute("aria-hidden", String(!open));
  if (open) { renderDrawer(); $("#closeDrawer").focus(); } else { $("#drawerBtn").focus(); }
}

function download(name, text) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/markdown" }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

// ---------- hash ----------
function scrollToHash() {
  const id = decodeURIComponent(location.hash.replace(/^#/, ""));
  if (!id) return;
  const el = document.getElementById(id);
  if (!el) return;
  const h = document.querySelector("header").getBoundingClientRect().height + 16;
  const y = el.getBoundingClientRect().top + window.scrollY - h;
  window.scrollTo({ top: y, behavior: "smooth" });
  el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash");
}

// ---------- theme ----------
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem("ma-theme", t); } catch {}
}
function initTheme() {
  let t = "dark";
  try { t = localStorage.getItem("ma-theme") || "dark"; } catch {}
  setTheme(t);
}

// ---------- events ----------
function wire() {
  $("#themeBtn").addEventListener("click", () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
  $("#drawerBtn").addEventListener("click", () => setDrawer(true));
  $("#closeDrawer").addEventListener("click", () => setDrawer(false));
  $("#scrim").addEventListener("click", () => setDrawer(false));
  document.addEventListener("keydown", e => { if (e.key === "Escape") setDrawer(false); });

  const apply = () => { state.q = $("#q").value; render(); };
  $("#q").addEventListener("input", apply);
  $("#heroQ").addEventListener("input", e => { $("#q").value = e.target.value; apply(); });
  $("#heroGo").addEventListener("click", () => { $("#heroQ").value = $("#q").value; document.getElementById("atlas").scrollIntoView({ behavior: "smooth" }); });
  $("#domain").addEventListener("change", e => { state.domain = e.target.value; render(); });
  $("#level").addEventListener("change", e => { state.level = e.target.value; render(); });
  $("#sort").addEventListener("change", e => { state.sort = e.target.value; render(); });
  $("#reset").addEventListener("click", () => {
    state = { q: "", domain: "", level: "", sort: "curated" };
    $("#q").value = ""; $("#heroQ").value = ""; $("#domain").value = ""; $("#level").value = ""; $("#sort").value = "curated";
    render();
  });
  $$("[data-quick]").forEach(b => b.addEventListener("click", () => {
    $$("[data-quick]").forEach(x => x.setAttribute("aria-pressed", "false"));
    b.setAttribute("aria-pressed", "true");
    $("#q").value = b.dataset.quick; state.q = b.dataset.quick;
    render(); document.getElementById("atlas").scrollIntoView({ behavior: "smooth" });
  }));

  document.addEventListener("click", e => {
    const save = e.target.closest("[data-save]");
    if (save && save.dataset.save) {
      const url = save.dataset.save;
      if (watch.has(url)) watch.delete(url); else watch.add(url);
      saveWatch(); renderDrawer(); return;
    }
    const rm = e.target.closest("[data-remove]");
    if (rm) { watch.delete(rm.dataset.remove); saveWatch(); renderDrawer(); return; }
    const path = e.target.closest("[data-path]");
    if (path) {
      JSON.parse(path.dataset.path).forEach(u => watch.add(u));
      saveWatch(); renderDrawer(); setDrawer(true); return;
    }
    const a = e.target.closest('a[href^="#"]');
    if (a) {
      const id = a.getAttribute("href").slice(1);
      if (!id) return;
      e.preventDefault();
      history.replaceState(null, "", "#" + id);
      scrollToHash();
    }
  });

  $("#copyLinks").addEventListener("click", async () => {
    const text = watchedItems().filter(c => c.url).map(c => `${c.title} — ${c.channel}\n${c.url}`).join("\n\n");
    try { await navigator.clipboard.writeText(text); $("#copyMsg").textContent = "copied"; }
    catch { $("#copyMsg").textContent = "copy blocked"; }
    setTimeout(() => ($("#copyMsg").textContent = ""), 1800);
  });
  $("#downloadMd").addEventListener("click", () => {
    const items = watchedItems();
    const md = `# My Math Atlas watchlist\n\n` + items.map(c => `## ${c.title}\n- Creator: ${c.channel}\n- Topic: ${c.topic}\n- Domain: ${c.domain}\n- Length: ${c.mins ?? "?"} min\n- ${c.url ?? "no link recorded"}\n`).join("\n");
    download("math-atlas-watchlist.md", md);
  });
  $("#clearList").addEventListener("click", () => { watch.clear(); saveWatch(); renderDrawer(); });

  window.addEventListener("hashchange", scrollToHash);
  window.addEventListener("resize", () => { if (location.hash) scrollToHash(); });
}

// ---------- load ----------
async function load() {
  try {
    const res = await fetch("../topics.json", { cache: "no-store" });
    if (!res.ok) throw new Error(String(res.status));
    const json = await res.json();
    DATA = Array.isArray(json) ? json : json.topics;
    if (!Array.isArray(DATA) || !DATA.length) throw new Error("empty");
  } catch (err) {
    DATA = SAMPLE;
    const note = document.createElement("p");
    note.className = "mono mx-auto max-w-6xl px-5 py-2";
    note.style.color = "var(--amber)";
    note.textContent = `sample data — topics.json could not be loaded (${err.message})`;
    document.querySelector("main").prepend(note);
  }
  renderStats(); renderFilters(); renderPaths(); render();
  if (location.hash) requestAnimationFrame(scrollToHash);
}

initTheme();
loadWatch();
wire();
load();
