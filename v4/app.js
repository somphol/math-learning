// v4 — warm editorial field guide. Zero build, no dependencies.
// Reads ../topics.json; falls back to a labelled sample.

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = (n) => n == null ? null : n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, "") + "M"
  : n >= 1e3 ? Math.round(n / 1e3) + "K" : String(n);

const SAMPLE = [{
  id: "sample", topic: "Sample — trigonometry as one idea", domain: "Foundations", level: "school",
  prereqs: "right triangles", start: "Lemma — All of Trigonometry Is One Spinning Circle",
  gap: "Sample data: shows the circle, never shows anyone who needs it.", our_angle: "Sample.",
  candidates: [{ url: "https://www.youtube.com/watch?v=wgNLxPpWz5M", channel: "Lemma", title: "All of Trigonometry Is One Spinning Circle", views: 821074, views_on: "2026-11-27", mins: 6, approach: "", why: "Sample: the cleanest compression in the field.", misses: "Sample: no job, no instrument." }]
}];

let DATA = [];
const state = { q: "", domain: "", sort: "curated" };
let saved = new Set();
const KEY = "ma4-watchlist";

const vid = (url) => {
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
const allVideos = () => DATA.flatMap(t => t.candidates.map(c => ({ ...c, topic: t.topic, domain: t.domain, tid: t.id })));
const savedItems = () => { const all = allVideos(); return [...saved].map(u => all.find(c => c.url === u)).filter(Boolean); };

function statCell(n, label) {
  return `<div><b>${n}</b><span class="mono" style="display:block;margin-top:4px">${label}</span></div>`;
}

function renderStats() {
  const domains = new Set(DATA.map(t => t.domain).filter(Boolean));
  const vids = DATA.reduce((n, t) => n + t.candidates.length, 0);
  const dated = DATA.reduce((n, t) => n + t.candidates.filter(c => c.views != null).length, 0);
  $("#stats").innerHTML = statCell(DATA.length, "topics") + statCell(vids, "videos")
    + statCell(domains.size, "domains") + statCell(`${dated}/${vids}`, "dated counts");
}

function renderToolbar() {
  const domains = [...new Set(DATA.map(t => t.domain).filter(Boolean))].sort();
  $("#domain").innerHTML = `<option value="">All domains</option>` + domains.map(d => `<option>${esc(d)}</option>`).join("");
}

function cover(url, domain) {
  const id = vid(url);
  // A playlist URL yields no video id. Rather than an empty beige rectangle, the domain
  // becomes the picture: a typographic cover that still says what the card is about.
  const img = id
    ? `<img data-domain="${esc(domain || "")}" src="https://i.ytimg.com/vi/${esc(id)}/hqdefault.jpg" alt="" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'cover-fallback',textContent:this.dataset.domain||''}))">`
    : `<div class="cover-fallback">${esc(domain || "")}</div>`;
  return `<div class="cover">${img}<span class="badge">${esc(domain || "")}</span></div>`;
}

function altRow(c) {
  const id = vid(c.url);
  const img = id ? `<img src="https://i.ytimg.com/vi/${esc(id)}/mqdefault.jpg" alt="" loading="lazy" onerror="this.remove()">` : "";
  const views = c.views != null ? `${fmt(c.views)} · ${esc(c.views_on)}` : "not measured";
  const title = c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${esc(c.title)}</a>` : esc(c.title);
  return `<div class="alt">${img}<div style="min-width:0">
    <p class="t">${title}</p>
    <p class="m">${esc(c.channel)} · ${views}${c.mins ? ` · ${c.mins} min` : ""}</p>
    <p class="wy"><span>Why:</span> ${esc(c.why || "")}</p>
    <p class="ms"><span>Leaves out:</span> ${esc(c.misses || "")}</p>
    <button class="chip" style="margin-top:6px" data-save="${esc(c.url || "")}">+ Watchlist</button>
  </div></div>`;
}

function card(t) {
  const [first, ...rest] = t.candidates;
  if (!first) return "";
  const views = first.views != null
    ? `${fmt(first.views)} views · counted ${esc(first.views_on)}`
    : `<span style="color:var(--gold)">not measured</span>`;
  return `<article class="topic" id="${esc(t.id)}" data-card>
    ${cover(first.url, t.domain)}
    <div class="tbody">
      <h3><a href="#${esc(t.id)}">${esc(t.topic)}</a></h3>
      <p class="meta">${esc(t.level || "")}${t.prereqs ? ` · assumes ${esc(t.prereqs)}` : ""}</p>

      ${t.start ? `<div class="start"><span class="lbl">Start here</span><span>${esc(t.start)}</span></div>` : ""}

      <div class="block2">
        <span class="lbl">Why it earns a place</span>
        <p>${esc(first.why || "")}</p>
        <p class="meta" style="margin-top:6px">${esc(first.channel)} · ${views}${first.mins ? ` · ${first.mins} min` : ""}</p>
      </div>

      <div class="gap">
        <span class="lbl">What no video here does</span>
        <p>${esc(t.gap || "")}</p>
      </div>

      <div class="row">
        ${first.url ? `<a class="btn btn-primary" href="${esc(first.url)}" target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a>`
                    : `<span class="btn" style="color:var(--muted)">no link recorded</span>`}
        <button class="btn save" data-save="${esc(first.url || "")}">+ Watchlist</button>
      </div>

      ${rest.length ? `<div class="more">
        <p class="lbl" style="margin:0 0 6px">All ${t.candidates.length} videos on this topic${rest.length > 4 ? ` · showing 5` : ""}</p>
        <div class="alts">${rest.slice(0, 4).map(altRow).join("")}</div>
        ${rest.length > 4 ? `<div class="alts" id="more-${esc(t.id)}" hidden>${rest.slice(4).map(altRow).join("")}</div>
        <button class="chip" style="margin-top:10px" data-expand="${esc(t.id)}">Show the other ${rest.length - 4}</button>` : ""}
      </div>` : `<div class="more"><p class="lbl" style="margin:0">1 video on this topic</p></div>`}
    </div>
  </article>`;
}

function matches(t) {
  if (state.domain && t.domain !== state.domain) return false;
  const term = state.q.trim().toLowerCase();
  if (!term) return true;
  const hay = [t.topic, t.gap, t.our_angle, t.prereqs, t.domain, t.level, t.start,
    ...t.candidates.flatMap(c => [c.channel, c.title, c.why, c.misses])].join(" ").toLowerCase();
  return hay.includes(term);
}

function render() {
  let list = DATA.filter(matches);
  if (state.sort === "az") list = [...list].sort((a, b) => a.topic.localeCompare(b.topic));
  if (state.sort === "views") list = [...list].sort((a, b) => (b.candidates[0]?.views ?? -1) - (a.candidates[0]?.views ?? -1));

  $("#grid").innerHTML = list.map(card).join("");
  $("#resultCount").textContent = `${list.length} of ${DATA.length} topics`;
  $("#empty").hidden = list.length > 0;
  if (!list.length) $("#empty").textContent = `Nothing matches${state.q ? ` “${state.q}”` : ""}. The atlas holds ${DATA.length} topics — try a creator, or reset.`;
  paintCounts();
  renderDrawer();
}

function paintCounts() {
  const n = savedItems().length;
  $("#count").textContent = n;
  $("#drawerCount").textContent = n;
  $$("[data-save]").forEach(b => {
    const on = saved.has(b.dataset.save);
    b.textContent = on ? "✓ Saved" : "+ Watchlist";
    b.setAttribute("aria-pressed", String(on));
  });
}

function renderDrawer() {
  const items = savedItems();
  const mins = items.reduce((n, c) => n + (Number(c.mins) || 0), 0);
  const doms = new Set(items.map(c => c.domain).filter(Boolean));
  const summary = items.length ? `${items.length} video${items.length > 1 ? "s" : ""} · ${mins ? mins + " min" : "length unknown"} · ${doms.size} domain${doms.size === 1 ? "" : "s"}` : "";
  $("#drawerBody").innerHTML = items.length ? items.map(c => `
    <div class="ditem">
      <p class="t">${esc(c.title)}</p>
      <p class="m">${esc(c.channel)} · ${esc(c.topic)}</p>
      <p class="a">
        ${c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">Watch ↗</a>` : ""}
        <button data-remove="${esc(c.url)}">Remove</button>
      </p>
    </div>`).join("")
    : `<p style="color:var(--dim);font-size:.9rem">Nothing saved yet. Use <em>+ Watchlist</em> on a card, or load a learning path.</p>`;
  const foot = document.getElementById("drawerSummary");
  if (foot) foot.textContent = summary;
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify([...saved])); } catch {}
  paintCounts();
}
function load() {
  try { saved = new Set(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch { saved = new Set(); }
}

function renderPaths() {
  const pick = ids => ids.map(id => DATA.find(t => t.id === id)).filter(Boolean);
  const paths = [
    { name: "Linear algebra foundations", blurb: "Vectors as arrows, then matrices as transformations of space.", ids: ["linear-algebra-intuition"] },
    { name: "Calculus to optimisation", blurb: "The derivative as a paradox, then the algorithm that follows it downhill.", ids: ["derivative-as-limit", "gradient-descent"] },
    { name: "Probability & information", blurb: "Updating a belief from evidence, then taking a signal apart into sines.", ids: ["bayes-updating", "fourier-decompose"] }
  ];
  $("#paths").innerHTML = paths.map(p => {
    const ts = pick(p.ids);
    const urls = ts.flatMap(t => t.candidates.map(c => c.url)).filter(Boolean);
    return `<article class="path">
      <p class="mono" style="color:var(--gold)">${ts.length} topics · ${urls.length} videos</p>
      <h3>${esc(p.name)}</h3>
      <p>${esc(p.blurb)}</p>
      <ol>${ts.map(t => `<li><a href="#${esc(t.id)}">${esc(t.topic)}</a></li>`).join("")}</ol>
      <button class="btn" style="margin-top:16px" data-path='${esc(JSON.stringify(urls))}'>Load into watchlist</button>
    </article>`;
  }).join("");
}

function renderAbout() {
  const cards = [
    ["Honest gaps, not hype", "Every topic names the one thing its best video does not do. If we cannot say what is missing, it does not belong here."],
    ["Measured counts, dated", "View counts are read from the video's own page on a stated day. Where we could not read one, the card says not measured rather than guessing."],
    ["A watchlist that remembers", "Saved in your browser. No accounts, no server, no tracking — copy the links or take a markdown file with you."]
  ];
  const ethos = [
    ["0", "videos ranked by view count"],
    ["100%", "of topics state a gap"],
    ["13", "topics, hand-checked"]
  ];
  $("#aboutCols").innerHTML = cards.map(([h, p]) => `<div><h4 style="margin:0;font-family:Newsreader,Georgia,serif;font-weight:400;font-size:1.15rem">${esc(h)}</h4>
    <p style="margin:6px 0 0;font-size:.88rem;color:var(--dim)">${esc(p)}</p></div>`).join("");
  $("#ethosCols").innerHTML = ethos.map(([n, l]) => `<div><p style="margin:0;font-family:Newsreader,Georgia,serif;font-size:2.4rem;color:var(--gold)">${esc(n)}</p>
    <p>${esc(l)}</p></div>`).join("");
}

function scrollToHash() {
  const id = decodeURIComponent(location.hash.replace(/^#/, ""));
  if (!id) return;
  const el = document.getElementById(id);
  if (!el) return;
  const h = document.querySelector("header.nav").getBoundingClientRect().height + 18;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - h, behavior: "smooth" });
  el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash");
}

function setTheme(t) {
  document.documentElement.dataset.theme = t;
  $("#themeLabel").textContent = t === "dark" ? "Dark" : "Light";
  try { localStorage.setItem("ma4-theme", t); } catch {}
}

function setDrawer(open) {
  $("#drawer").dataset.open = String(open);
  $("#scrim").dataset.open = String(open);
  $("#drawer").setAttribute("aria-hidden", String(!open));
}

function wire() {
  $("#themeBtn").onclick = () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  $("#drawerBtn").onclick = () => { renderDrawer(); setDrawer(true); };
  $("#closeDrawer").onclick = () => setDrawer(false);
  $("#scrim").onclick = () => setDrawer(false);
  window.addEventListener("keydown", e => { if (e.key === "Escape") setDrawer(false); });

  $("#q").oninput = e => { state.q = e.target.value; render(); };
  $("#heroQ").oninput = e => { $("#q").value = e.target.value; state.q = e.target.value; render(); };
  $("#heroGo").onclick = () => document.getElementById("atlas").scrollIntoView({ behavior: "smooth" });
  $("#domain").onchange = e => { state.domain = e.target.value; render(); };
  $("#sort").onchange = e => { state.sort = e.target.value; render(); };
  $("#reset").onclick = () => { state.q = ""; state.domain = ""; state.sort = "curated"; $("#q").value = ""; $("#heroQ").value = ""; $("#domain").value = ""; $("#sort").value = "curated"; render(); };

  $$("#quick [data-quick]").forEach(b => b.onclick = () => {
    $$("#quick [data-quick]").forEach(x => x.setAttribute("aria-pressed", "false"));
    b.setAttribute("aria-pressed", "true");
    state.q = b.dataset.quick; $("#q").value = state.q; $("#heroQ").value = state.q;
    render(); document.getElementById("atlas").scrollIntoView({ behavior: "smooth" });
  });

  document.addEventListener("click", e => {
    const ex = e.target.closest("[data-expand]");
    if (ex) {
      const id = ex.dataset.expand;
      const rest2 = document.getElementById("more-" + id);
      if (rest2) { const open = !rest2.hidden; rest2.hidden = open; ex.textContent = open ? `Show the other ${rest2.children.length}` : "Show fewer"; }
      return;
    }
    const sv = e.target.closest("[data-save]");
    if (sv && sv.dataset.save) { const u = sv.dataset.save; saved.has(u) ? saved.delete(u) : saved.add(u); save(); renderDrawer(); return; }
    const rm = e.target.closest("[data-remove]");
    if (rm) { saved.delete(rm.dataset.remove); save(); renderDrawer(); return; }
    const p = e.target.closest("[data-path]");
    if (p) { JSON.parse(p.dataset.path).forEach(u => saved.add(u)); save(); renderDrawer(); setDrawer(true); return; }
    const a = e.target.closest('a[href^="#"]');
    if (a) { const id = a.getAttribute("href").slice(1); if (!id) return; e.preventDefault(); history.replaceState(null, "", "#" + id); scrollToHash(); }
  });

  $("#copyLinks").onclick = async () => {
    const txt = savedItems().filter(c => c.url).map(c => `${c.title} — ${c.channel}\n${c.url}`).join("\n\n");
    try { await navigator.clipboard.writeText(txt); $("#copyLinks").textContent = "Copied"; }
    catch { $("#copyLinks").textContent = "Blocked"; }
    setTimeout(() => ($("#copyLinks").textContent = "Copy links"), 1600);
  };
  $("#downloadMd").onclick = () => {
    const md = "# My Maths Field Guide watchlist\n\n" + savedItems().map(c =>
      `## ${c.title}\n- ${c.channel}\n- Topic: ${c.topic} (${c.domain})\n- ${c.mins ?? "?"} min\n- ${c.url ?? "no link recorded"}\n`).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([md], { type: "text/markdown" }));
    a.download = "maths-field-guide-watchlist.md"; a.click(); URL.revokeObjectURL(a.href);
  };
  $("#clearList").onclick = () => { saved.clear(); save(); renderDrawer(); };
  window.addEventListener("hashchange", scrollToHash);
  window.addEventListener("resize", () => { if (location.hash) scrollToHash(); });
}

function renderImages() {
  const ids = [];
  for (const t of DATA) for (const c of t.candidates) { const v = vid(c.url); if (v && !ids.includes(v)) ids.push(v); }
  const hero = ids.slice(0, 6).map(id => `<img src="https://i.ytimg.com/vi/${esc(id)}/hqdefault.jpg" alt="" loading="lazy" onerror="this.remove()">`).join("");
  $("#mosaic").innerHTML = hero;
  $("#band").innerHTML = ids.slice(6, 14).map(id => `<img src="https://i.ytimg.com/vi/${esc(id)}/mqdefault.jpg" alt="" loading="lazy" onerror="this.remove()">`).join("");
  const first = ids[0];
  if (first) {
    const wash = document.createElement("div");
    wash.className = "wash";
    wash.style.backgroundImage = `url(https://i.ytimg.com/vi/${first}/maxresdefault.jpg)`;
    document.body.prepend(wash);
  }
}

async function boot() {
  load();
  const stored = (() => { try { return localStorage.getItem("ma4-theme"); } catch { return null; } })();
  setTheme(stored || "light");
  try {
    const r = await fetch("../topics.json", { cache: "no-store" });
    if (!r.ok) throw new Error(String(r.status));
    const j = await r.json();
    DATA = Array.isArray(j) ? j : j.topics;
    if (!Array.isArray(DATA) || !DATA.length) throw new Error("empty");
  } catch (err) {
    DATA = SAMPLE;
    const n = document.createElement("p");
    n.className = "mono"; n.style.cssText = "color:var(--gold);padding:10px 22px";
    n.textContent = `sample data — topics.json could not be loaded (${err.message})`;
    document.querySelector("main").prepend(n);
  }
  renderStats(); renderToolbar(); renderPaths(); renderAbout(); render(); renderImages();
  if (location.hash) requestAnimationFrame(scrollToHash);
}

wire();
boot();
