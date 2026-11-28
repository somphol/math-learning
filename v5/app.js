// v5 — Math Trails: places paired with the maths they cause, and the atlas entry that teaches it.
// Reads ../topics.json for the cross-links so a trail and its videos cannot drift apart.

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const fmt = (n) => n == null ? "not measured" : n >= 1e6 ? (n/1e6).toFixed(n>=1e7?0:1).replace(/\.0$/,"")+"M" : n >= 1e3 ? Math.round(n/1e3)+"K" : String(n);

const IMG = {
  venice: "https://images.unsplash.com/photo-1514890547357-a9ee288728e0?w=1000&q=70",
  "golden-gate": "https://images.unsplash.com/photo-1521747116042-5a810fda9664?w=1000&q=70",
  angkor: "https://images.unsplash.com/photo-1600529266208-3b3f3b4e1a1f?w=1000&q=70",
  netherlands: "https://images.unsplash.com/photo-1534351590666-13e3e96b5017?w=1000&q=70",
  "grand-canyon": "https://images.unsplash.com/photo-1615551043360-33de8b5f410c?w=1000&q=70",
  lapland: "https://images.unsplash.com/photo-1483347756197-71ef80e95f73?w=1000&q=70"
};

let TOPICS = [];

function topicById(id) { return TOPICS.find(t => t.id === id) || null; }

function learnBlock(p) {
  const t = p.topic_id ? topicById(p.topic_id) : null;
  if (t) {
    const first = t.candidates[0] || {};
    return `<div class="learn">
      <p class="lab" style="margin:0 0 4px">Videos on this idea</p>
      <p class="t">${esc(t.topic)}</p>
      <p class="m">${t.candidates.length} video${t.candidates.length === 1 ? "" : "s"} in the atlas${first.channel ? ` · starts with ${esc(first.channel)}` : ""}</p>
      <p style="margin:8px 0 0"><a href="../#${esc(t.id)}">Open the topic in the atlas →</a></p>
    </div>`;
  }
  return `<div class="learn">
    <p class="lab" style="margin:0 0 4px">Videos on this idea</p>
    <p class="empty">The atlas has no videos for this yet — this is a gap in the directory, not a gap in the place.</p>
    <p style="margin:8px 0 0"><a href="../#atlas">See what the atlas covers →</a></p>
  </div>`;
}

function card(p) {
  const img = IMG[p.id] ? `<img class="pair-img" src="${IMG[p.id]}" alt="${esc(p.place)}" loading="lazy" onerror="this.remove()">` : "";
  const ok = p.status.startsWith("sourced") || p.status.startsWith("maths checked");
  return `<article class="pair" id="${esc(p.id)}">
    <div class="pair-head">
      ${img}
      <div class="pair-body">
        <h2>${esc(p.place)}</h2>
        <p class="place">${esc(p.country)} · ${p.coords[1].toFixed(3)}°, ${p.coords[0].toFixed(3)}°</p>
        <p class="concept">${esc(p.concept)}</p>
        <p class="formula">${esc(p.formula)}</p>

        <span class="lab">Why this place causes it</span>
        <p class="body">${esc(p.why_here)}</p>

        <span class="lab">Measure it yourself</span>
        <div class="measure"><p class="body" style="margin:0">${esc(p.measure)}</p></div>
        <p class="expected"><strong>What you should find:</strong> ${esc(p.expected)}</p>

        <span class="status ${ok ? "ok" : "todo"}">${esc(p.status)}</span>
        <p class="src">${p.sources.map(esc).join(" · ")}</p>

        ${learnBlock(p)}
      </div>
    </div>
  </article>`;
}

function setTheme(t) {
  document.documentElement.dataset.theme = t;
  $("#themeBtn").textContent = t === "dark" ? "◐ Dark" : "◐ Light";
  try { localStorage.setItem("mt-theme", t); } catch {}
}

async function boot() {
  let pairs = [];
  try {
    const r = await fetch("pairs.json", { cache: "no-store" });
    if (!r.ok) throw new Error(String(r.status));
    pairs = (await r.json()).pairs || [];
  } catch (e) {
    document.body.insertAdjacentHTML("afterbegin", `<p class="mono" style="padding:14px 22px;color:#a63f31">could not load pairs.json — serve this folder over HTTP</p>`);
    return;
  }
  try {
    const r = await fetch("../topics.json", { cache: "no-store" });
    if (r.ok) { const j = await r.json(); TOPICS = Array.isArray(j) ? j : j.topics || []; }
  } catch {}
  $("#strip").innerHTML = pairs.map(p => IMG[p.id] ? `<img src="${IMG[p.id]}" alt="" loading="lazy" onerror="this.remove()">` : "").join("");
  $("#pairs").innerHTML = pairs.map(card).join("");
}

$("#themeBtn").onclick = () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
(() => { let t = "light"; try { t = localStorage.getItem("mt-theme") || "light"; } catch {} setTheme(t); })();
boot();
