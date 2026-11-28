// Math Learning — topic-by-topic video map.
// Zero build. Fetches ./topics.json; if that fails, renders a small sample dataset.

const SAMPLE = {
  sample: true,
  topics: [
    {
      id: "sample-trig",
      topic: "Sample — trigonometry as one idea",
      domain: "Foundations",
      level: "school → early undergrad",
      prereqs: "right triangles, SOH-CAH-TOA",
      start: "Lemma — All of Trigonometry Is One Spinning Circle",
      gap: "Sample data: shows the circle, never shows anyone who needs it.",
      our_angle: "Sample data.",
      candidates: [
        {
          url: "https://www.youtube.com/watch?v=wgNLxPpWz5M",
          channel: "Lemma",
          title: "All of Trigonometry Is One Spinning Circle",
          views: 821074, views_on: "2026-11-27", mins: 6,
          approach: "one point spinning on a circle",
          why: "Sample: the cleanest compression in the field.",
          misses: "Sample: no job, no instrument."
        },
        {
          url: null, channel: "MIT OpenCourseWare",
          title: "A video with no link, to show the null-url path",
          views: null, views_on: null, mins: 40,
          approach: "sample",
          why: "Sample: proves url:null renders without a broken anchor.",
          misses: "Sample: and that views:null says not measured."
        }
      ]
    }
  ]
};

const $ = (sel) => document.querySelector(sel);
const out = $("#out"), statusEl = $("#status"), emptyEl = $("#empty");
const qEl = $("#q"), pillsEl = $("#pills"), tocEl = $("#toc"), tocMobileEl = $("#tocMobile");
const themeBtn = $("#themeBtn"), themeLabel = $("#themeLabel"), measuredBtn = $("#measuredBtn"), clearBtn = $("#clearBtn");

let DATA = [];
let state = { q: "", domain: "All", measuredOnly: false };

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = (n) => n == null ? null
  : n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, "") + "M"
  : n >= 1e3 ? Math.round(n / 1e3) + "K" : String(n);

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

function domainList() {
  return ["All", ...Array.from(new Set(DATA.map(t => t.domain).filter(Boolean)))];
}

function renderPills() {
  pillsEl.innerHTML = domainList().map(d => `
    <button type="button" data-domain="${esc(d)}" aria-pressed="${d === state.domain}"
      class="rounded-full border px-3 py-1 text-xs transition border-ink-line text-slate-400 hover:text-slate-100 aria-pressed:border-link aria-pressed:bg-link/10 aria-pressed:text-link dark:border-ink-line dark:text-slate-400 dark:hover:text-slate-100 border-paper-line">
      ${esc(d)}
    </button>`).join("");
}

function renderToc(list) {
  const items = list.map(t => `
    <a href="#${esc(t.id)}" data-toc="${esc(t.id)}"
       class="rounded px-1.5 py-1 text-[13px] leading-snug text-slate-400 hover:bg-white/5 hover:text-slate-100 dark:text-slate-400 dark:hover:text-slate-100">
      ${esc(t.topic)}
    </a>`).join("");
  tocEl.innerHTML = items;
  tocMobileEl.innerHTML = items.replaceAll("text-[13px]", "text-sm");
  $("#tocCount").textContent = `${list.length} of ${DATA.length} shown`;
  $("#mobileCount").textContent = `(${list.length})`;
}

function youtubeBadge(url) {
  if (!url) return `<span class="rounded-md border border-ink-line px-2 py-1 text-[11px] text-slate-500 dark:border-ink-line">no link recorded</span>`;
  return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer"
     class="inline-flex items-center gap-1 rounded-md border border-link/40 bg-link/10 px-2 py-1 text-[11px] font-medium text-link hover:bg-link/20">
     Watch on YouTube <span aria-hidden="true">↗</span></a>`;
}

function thumb(url, title) {
  const id = videoId(url);
  if (!id) return "";
  return `<img src="https://i.ytimg.com/vi/${esc(id)}/mqdefault.jpg" alt="" loading="lazy" width="168" height="94"
      class="hidden h-[94px] w-[168px] shrink-0 rounded-lg border border-ink-line object-cover sm:block dark:border-ink-line border-paper-line"
      onerror="this.remove()">`;
}

function candidate(c) {
  const views = c.views == null
    ? `<span class="text-warn">not measured</span>`
    : `<span class="text-slate-300 dark:text-slate-300">${fmt(c.views)} views</span> <span class="text-slate-500" title="count read on ${esc(c.views_on)}">· ${esc(c.views_on)}</span>`;
  const mins = c.mins ? `<span class="text-slate-500">· ${esc(c.mins)} min</span>` : "";
  const title = c.url
    ? `<a class="font-medium text-link hover:underline" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${esc(c.title)}</a>`
    : `<span class="font-medium">${esc(c.title)}</span>`;
  return `
  <li class="flex gap-3 border-t border-ink-line/70 py-3 first:border-0 first:pt-0 dark:border-ink-line/70 border-paper-line">
    ${thumb(c.url, c.title)}
    <div class="min-w-0 flex-1">
      <div class="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        ${title} ${youtubeBadge(c.url)}
      </div>
      <p class="mt-0.5 text-xs text-slate-500">${esc(c.channel)} ${views} ${mins}</p>
      <p class="mt-1.5 text-[13px] leading-relaxed"><span class="font-semibold text-accent dark:text-accent">Covers:</span> <span class="text-slate-300 dark:text-slate-300">${esc(c.why)}</span></p>
      <p class="mt-1 rounded-md border-l-2 border-warn/60 bg-warn/5 px-2 py-1 text-[13px] leading-relaxed">
        <span class="font-semibold text-warn dark:text-warn">Leaves out:</span> <span class="text-slate-300 dark:text-slate-300">${esc(c.misses)}</span>
      </p>
      ${c.follow_up ? `<p class="mt-1 text-xs"><span class="text-slate-500">Follow-up:</span> <a class="text-link hover:underline" href="${esc(c.follow_up)}" target="_blank" rel="noopener noreferrer">${esc(c.follow_up_title || "watch next")}</a></p>` : ""}
    </div>
  </li>`;
}

function card(t) {
  return `
  <article id="${esc(t.id)}" data-card data-domain="${esc(t.domain || "")}"
    class="rounded-2xl border border-ink-line bg-ink-soft p-4 sm:p-5 dark:border-ink-line dark:bg-ink-soft border-paper-line bg-paper-soft">
    <div class="flex flex-wrap items-start justify-between gap-2">
      <div class="min-w-0">
        <h2 class="text-balance text-lg font-semibold tracking-tight sm:text-xl">${esc(t.topic)}</h2>
        <p class="mt-0.5 text-xs text-slate-500">${esc(t.level || "")}${t.prereqs ? ` · assumes ${esc(t.prereqs)}` : ""}</p>
      </div>
      <div class="flex flex-wrap items-center gap-1.5">
        ${t.domain ? `<span class="rounded-full border border-ink-line px-2 py-0.5 text-[11px] text-slate-400 dark:border-ink-line">${esc(t.domain)}</span>` : ""}
        <a href="#${esc(t.id)}" class="rounded-full border border-ink-line px-2 py-0.5 text-[11px] text-slate-500 hover:text-link dark:border-ink-line" aria-label="Link to ${esc(t.topic)}">#</a>
      </div>
    </div>

    ${t.start ? `<p class="mt-2 text-sm"><span class="rounded bg-accent/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent">Start here</span> <span class="ml-1 text-slate-300 dark:text-slate-300">${esc(t.start)}</span></p>` : ""}

    <ul class="mt-3">${t.candidates.map(candidate).join("")}</ul>

    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <p class="rounded-xl border border-ink-line px-3 py-2 text-[13px] dark:border-ink-line border-paper-line">
        <span class="block text-[10px] font-bold uppercase tracking-wider text-slate-500">The gap</span>
        ${esc(t.gap)}
      </p>
      <p class="rounded-xl border border-ink-line px-3 py-2 text-[13px] dark:border-ink-line border-paper-line">
        <span class="block text-[10px] font-bold uppercase tracking-wider text-slate-500">Our angle</span>
        ${esc(t.our_angle)}
      </p>
    </div>
  </article>`;
}

function matches(t) {
  if (state.domain !== "All" && t.domain !== state.domain) return false;
  if (state.measuredOnly && !t.candidates.some(c => c.views != null)) return false;
  const term = state.q.trim().toLowerCase();
  if (!term) return true;
  const hay = [t.topic, t.gap, t.our_angle, t.prereqs, t.domain, t.start,
    ...t.candidates.flatMap(c => [c.channel, c.title, c.why, c.misses])].join(" ").toLowerCase();
  return hay.includes(term);
}

function render() {
  const list = DATA.filter(matches);
  out.innerHTML = list.map(card).join("");
  syncHeaderOffset();
  renderToc(list);
  renderPills();
  clearBtn.classList.toggle("hidden", !state.q && state.domain === "All" && !state.measuredOnly);
  emptyEl.classList.toggle("hidden", list.length > 0);
  if (!list.length) {
    emptyEl.innerHTML = `Nothing matches${state.q ? ` “${esc(state.q)}”` : ""}. This map holds ${DATA.length} topics and ${DATA.reduce((n, t) => n + t.candidates.length, 0)} videos — try a channel name, or clear the filters.`;
  }
  syncHashHighlight();
}

function syncHeaderOffset() {
  const h = document.querySelector("header");
  if (!h) return;
  document.documentElement.style.setProperty("--header-h", Math.round(h.getBoundingClientRect().height) + "px");
}

function scrollToHash(smooth = true) {
  const id = decodeURIComponent(location.hash.replace(/^#/, ""));
  if (!id) return false;
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
  el.classList.remove("flash");
  void el.offsetWidth;
  el.classList.add("flash");
  return true;
}

function syncHashHighlight() {
  document.querySelectorAll("[data-toc]").forEach(a => {
    const on = "#" + a.dataset.toc === location.hash;
    a.setAttribute("aria-current", on ? "true" : "false");
    a.classList.toggle("text-link", on);
    a.classList.toggle("bg-white/5", on);
  });
}

function setTheme(dark) {
  document.documentElement.classList.toggle("dark", dark);
  document.body.classList.toggle("bg-ink", dark);
  document.body.classList.toggle("text-slate-100", dark);
  document.body.classList.toggle("bg-paper", !dark);
  document.body.classList.toggle("text-slate-900", !dark);
  themeBtn.setAttribute("aria-pressed", String(dark));
  themeLabel.textContent = dark ? "Dark" : "Light";
  try { localStorage.setItem("ml-theme", dark ? "dark" : "light"); } catch {}
}

function initTheme() {
  let dark = true;
  try {
    const saved = localStorage.getItem("ml-theme");
    if (saved) dark = saved === "dark";
  } catch {}
  setTheme(dark);
}

// Events
qEl.addEventListener("input", () => { state.q = qEl.value; render(); });
pillsEl.addEventListener("click", (e) => {
  const b = e.target.closest("[data-domain]");
  if (!b) return;
  state.domain = b.dataset.domain;
  render();
});
measuredBtn.addEventListener("click", () => {
  state.measuredOnly = !state.measuredOnly;
  measuredBtn.setAttribute("aria-pressed", String(state.measuredOnly));
  render();
});
clearBtn.addEventListener("click", () => {
  state = { q: "", domain: "All", measuredOnly: false };
  qEl.value = ""; measuredBtn.setAttribute("aria-pressed", "false");
  render();
});
themeBtn.addEventListener("click", () => setTheme(!document.documentElement.classList.contains("dark")));
document.addEventListener("keydown", (e) => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "");
  if (e.key === "/" && !typing) { e.preventDefault(); qEl.focus(); qEl.select(); }
  if (e.key === "Escape" && document.activeElement === qEl) { qEl.value = ""; state.q = ""; render(); qEl.blur(); }
});
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute("href").slice(1);
  if (!id) return;
  e.preventDefault();
  const details = a.closest("details");
  if (details) details.removeAttribute("open");
  syncHeaderOffset();
  history.replaceState(null, "", "#" + id);
  if (!scrollToHash()) return;
  syncHashHighlight();
});
window.addEventListener("hashchange", () => { syncHeaderOffset(); scrollToHash(false); syncHashHighlight(); });
let resizeTimer = 0;
window.addEventListener("resize", () => {
  syncHeaderOffset();
  clearTimeout(resizeTimer);
  // A reflow moves every anchor. If the URL names a topic, keep the reader on it.
  resizeTimer = setTimeout(() => { if (location.hash) scrollToHash(false); }, 150);
});
if ("ResizeObserver" in window) {
  const hdr = document.querySelector("header");
  if (hdr) new ResizeObserver(syncHeaderOffset).observe(hdr);
}

// Load
async function load() {
  try {
    const res = await fetch("topics.json", { cache: "no-store" });
    if (!res.ok) throw new Error(String(res.status));
    const json = await res.json();
    DATA = Array.isArray(json) ? json : json.topics;
    if (!Array.isArray(DATA) || !DATA.length) throw new Error("empty");
  } catch (err) {
    DATA = SAMPLE.topics;
    statusEl.classList.remove("hidden");
    statusEl.innerHTML = `Showing <strong>sample data</strong> — <code>topics.json</code> could not be loaded (${esc(err.message)}). Serve this folder over HTTP to see the real map.`;
  }
  render();
  syncHeaderOffset();
  if (location.hash) requestAnimationFrame(() => { syncHeaderOffset(); scrollToHash(false); });
}

initTheme();
load();
