// Maths Field Guide v3 — static, zero build, no external assets.
// Data: ./topics.json. Everything else is rendered from that file.

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (ch) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[ch]));

const WATCH_KEY = "mfg-watch";
const THEME_KEY = "mfg-theme";

// Shown only when ./topics.json cannot be fetched. Real, dated data, clearly labelled.
const SAMPLE = [{
  id: "trig-one-idea",
  topic: "Trigonometry as one idea (the unit circle)",
  domain: "Foundations",
  level: "school → early undergrad",
  prereqs: "right triangles, SOH-CAH-TOA, what an angle is",
  start: "Lemma — All of Trigonometry Is One Spinning Circle",
  gap: "every candidate explains the circle; none of them shows a person who needs it, and none makes the viewer compute anything they can check.",
  our_angle: "The circle as an instrument, ending on the six segments as one drawing.",
  candidates: [
    { url: "https://www.youtube.com/watch?v=wgNLxPpWz5M", channel: "Lemma", title: "All of Trigonometry Is One Spinning Circle", views: 821074, views_on: "2026-11-27", mins: 6, approach: "one point spinning on a circle; every rule falls out of it", why: "the cleanest compression in the field: six minutes, no memorisation, tangent's blow-up included", misses: "no job, no instrument, no reason to need any of it; sec/csc/cot never appear" },
  ],
}];

const state = { q: "", domain: "", sort: "curated" };
let DATA = [];
let watch = new Set();
let sampleMode = false;
let asideObserver = null;
let lastFocus = null;
let drawerTimer = 0;

/* ---------- formatting ---------- */

const num = new Intl.NumberFormat("en-US");
const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function formatViews(views) {
  if (views === null || views === undefined) return "not measured";
  return `${num.format(views)} views`;
}

function formatDate(iso) {
  if (!iso) return "no date";
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return "no date";
  return dateFmt.format(date);
}

function formatLength(mins) {
  if (mins === null || mins === undefined) return "length not listed";
  if (mins < 60) return `${mins} min`;
  const hours = Math.floor(mins / 60);
  const rest = mins % 60;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

function videoId(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname.endsWith("youtu.be")) return parsed.pathname.slice(1) || null;
    const v = parsed.searchParams.get("v");
    if (v) return v;
    const match = parsed.pathname.match(/\/(?:embed|shorts|live)\/([\w-]{6,})/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

function candidateKey(topic, candidate) {
  return candidate.url || `${topic.id}::${candidate.channel}::${candidate.title}`;
}

function isStart(topic, candidate) {
  const start = String(topic.start || "").toLowerCase();
  return Boolean(start) &&
    start.includes(String(candidate.channel).toLowerCase()) &&
    start.includes(String(candidate.title).toLowerCase());
}

/* ---------- watchlist ---------- */

function loadWatch() {
  try {
    const raw = JSON.parse(localStorage.getItem(WATCH_KEY) || "[]");
    watch = new Set(Array.isArray(raw) ? raw.filter((key) => typeof key === "string") : []);
  } catch {
    watch = new Set();
  }
}

function saveWatch() {
  try { localStorage.setItem(WATCH_KEY, JSON.stringify([...watch])); } catch {}
}

function watchIndex() {
  const map = new Map();
  for (const topic of DATA) {
    for (const candidate of topic.candidates) {
      map.set(candidateKey(topic, candidate), { topic, candidate });
    }
  }
  return map;
}

function paintWatch() {
  const map = watchIndex();
  const live = [...watch].filter((key) => map.has(key));
  $("#watchCount").textContent = String(live.length);
  $$("[data-save]").forEach((button) => {
    const on = watch.has(button.dataset.save);
    button.setAttribute("aria-pressed", String(on));
    button.textContent = on ? "Saved ✓" : "Save";
    button.title = on ? "Remove from your watchlist" : "Save to your watchlist";
  });
  if (!$("#drawer").hidden) renderWatchList();
}

function renderWatchList() {
  const list = $("#watchList");
  const empty = $("#drawerEmpty");
  const map = watchIndex();
  const items = [...watch].map((key) => map.get(key)).filter(Boolean);
  empty.hidden = items.length > 0;
  list.innerHTML = items.map(({ topic, candidate }) => {
    const label = candidate.url
      ? `<a href="${esc(candidate.url)}" target="_blank" rel="noreferrer noopener">${esc(candidate.title)}</a>`
      : `<span>${esc(candidate.title)}</span>`;
    return `<li class="watch-item">
      <p class="watch-topic">${esc(topic.topic)}</p>
      <p class="watch-title">${label}</p>
      <p class="cand-meta">${esc(candidate.channel)} <span class="sep">·</span> ${esc(formatLength(candidate.mins))}</p>
      <div class="watch-actions">
        <button class="save-btn" type="button" data-remove="${esc(candidateKey(topic, candidate))}">Remove</button>
        <a class="link-btn" href="#${esc(topic.id)}">Go to topic</a>
      </div>
    </li>`;
  }).join("");
}

function toggleSave(button) {
  const key = button.dataset.save;
  if (watch.has(key)) watch.delete(key); else watch.add(key);
  saveWatch();
  paintWatch();
}

function openDrawer() {
  lastFocus = document.activeElement;
  const drawer = $("#drawer");
  const scrim = $("#scrim");
  renderWatchList();
  window.clearTimeout(drawerTimer);
  drawer.hidden = false;
  scrim.hidden = false;
  document.body.style.overflow = "hidden";
  requestAnimationFrame(() => {
    drawer.classList.add("open");
    scrim.classList.add("open");
    $("#closeDrawer").focus();
  });
}

function closeDrawer() {
  const drawer = $("#drawer");
  const scrim = $("#scrim");
  drawer.classList.remove("open");
  scrim.classList.remove("open");
  document.body.style.overflow = "";
  drawerTimer = window.setTimeout(() => {
    drawer.hidden = true;
    scrim.hidden = true;
  }, 220);
  if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
}

/* ---------- filtering ---------- */

function textOf(topic) {
  return [
    topic.topic, topic.domain, topic.level, topic.prereqs, topic.gap, topic.our_angle, topic.start,
    ...topic.candidates.flatMap((candidate) => [
      candidate.channel, candidate.title, candidate.approach, candidate.why, candidate.misses,
    ]),
  ].join(" ").toLowerCase();
}

function matches(topic) {
  if (state.domain && topic.domain !== state.domain) return false;
  const needle = state.q.trim().toLowerCase();
  return !needle || textOf(topic).includes(needle);
}

function visibleTopics() {
  const list = DATA.filter(matches);
  if (state.sort === "az") list.sort((a, b) => a.topic.localeCompare(b.topic));
  return list;
}

/* ---------- rendering ---------- */

function domainCounts() {
  const counts = new Map();
  for (const topic of DATA) counts.set(topic.domain, (counts.get(topic.domain) || 0) + 1);
  return counts;
}

function renderDomains() {
  const counts = domainCounts();
  const domains = [...counts.keys()].sort();
  const chip = (domain, label, n) => `<button class="chip" type="button" data-domain="${esc(domain)}" aria-pressed="${String(state.domain === domain)}">${esc(label)}${n === null ? "" : `<span class="n">${n}</span>`}</button>`;
  $("#domains").innerHTML =
    chip("", "All topics", DATA.length) +
    domains.map((domain) => chip(domain, domain, counts.get(domain))).join("");
}

function renderStats() {
  const candidates = DATA.reduce((sum, topic) => sum + topic.candidates.length, 0);
  const dated = DATA.reduce((sum, topic) => sum + topic.candidates.filter((candidate) => candidate.views !== null).length, 0);
  const domains = new Set(DATA.map((topic) => topic.domain)).size;
  $("#stats").innerHTML = [
    `<span><b>${DATA.length}</b> topics</span>`,
    `<span><b>${candidates}</b> videos</span>`,
    `<span><b>${domains}</b> domains</span>`,
    `<span><b>${dated}</b> dated counts, ${candidates - dated} not measured</span>`,
  ].join("");
  const dates = DATA.flatMap((topic) => topic.candidates.map((candidate) => candidate.views_on)).filter(Boolean).sort();
  $("#dataDate").textContent = dates.length ? formatDate(dates[dates.length - 1]) : "—";
}

function thumbHtml(domain, candidate) {
  const id = videoId(candidate.url);
  const mark = esc((domain || "?").slice(0, 1));
  return `<div class="thumb" aria-hidden="true">
    <span class="thumb-mark">${mark}</span>
    ${id ? `<img src="https://i.ytimg.com/vi/${esc(id)}/mqdefault.jpg" alt="" width="168" height="94" loading="lazy">` : ""}
  </div>`;
}

function candidateHtml(topic, candidate) {
  const key = candidateKey(topic, candidate);
  const title = candidate.url
    ? `<a href="${esc(candidate.url)}" target="_blank" rel="noreferrer noopener">${esc(candidate.title)}</a>`
    : `<span>${esc(candidate.title)}</span>`;
  const views = candidate.views === null || candidate.views === undefined
    ? `<span class="not-measured" title="No view count was observed for this video">not measured</span>`
    : `<span class="views">${formatViews(candidate.views)} <span class="date">· counted ${formatDate(candidate.views_on)}</span></span>`;
  const startTag = isStart(topic, candidate) ? ` <span class="start-tag" title="The start-here pick for this topic">start here</span>` : "";
  const saved = watch.has(key);

  return `<li class="cand" data-key="${esc(key)}">
    ${thumbHtml(topic.domain, candidate)}
    <div class="cand-main">
      <div class="cand-top">
        <h3 class="cand-title">${title}${startTag}</h3>
      </div>
      <p class="cand-meta">
        <span>${esc(candidate.channel)}</span>
        <span class="sep">·</span>
        <span>${esc(formatLength(candidate.mins))}</span>
        <span class="sep">·</span>
        ${views}
      </p>
      <p class="approach">${esc(candidate.approach)}</p>
      <div class="notes">
        <p class="note why"><span class="tag">Why</span>${esc(candidate.why)}</p>
        <p class="note miss"><span class="tag">Leaves out</span>${esc(candidate.misses)}</p>
      </div>
      <div class="cand-actions">
        ${candidate.url
          ? `<a class="link-btn" href="${esc(candidate.url)}" target="_blank" rel="noreferrer noopener">Watch on YouTube ↗</a>`
          : `<span class="no-link">No link recorded</span>`}
        <button class="save-btn" type="button" data-save="${esc(key)}" aria-pressed="${String(saved)}" title="${saved ? "Remove from your watchlist" : "Save to your watchlist"}">${saved ? "Saved ✓" : "Save"}</button>
      </div>
    </div>
  </li>`;
}

function topicHtml(topic) {
  const dated = topic.candidates.filter((candidate) => candidate.views !== null).length;
  return `<article class="topic" id="${esc(topic.id)}" data-domain="${esc(topic.domain || "")}">
    <header class="topic-head">
      <div>
        <p class="topic-kicker">${esc(topic.domain || "Topic")} · ${esc(topic.level || "")}</p>
        <h2 class="topic-title">
          <a href="#${esc(topic.id)}">${esc(topic.topic)}</a><a class="anchor" href="#${esc(topic.id)}" aria-label="Link to ${esc(topic.topic)}">#</a>
        </h2>
        <p class="prereq">Assumes ${esc(topic.prereqs || "no prior knowledge")}</p>
      </div>
    </header>
    <p class="start"><span class="tag">Start here</span>${esc(topic.start || "No start pick yet")}</p>
    <p class="gap"><span class="tag">The gap</span>${esc(topic.gap)}</p>
    <p class="angle"><span class="tag">How we would make it</span>${esc(topic.our_angle)}</p>
    <ol class="candidates">${topic.candidates.map((candidate) => candidateHtml(topic, candidate)).join("")}</ol>
    <footer class="topic-foot">
      <span>${topic.candidates.length} videos · ${dated} dated count${dated === 1 ? "" : "s"}</span>
      <a href="#top">Back to top ↑</a>
    </footer>
  </article>`;
}

function renderIndex(list) {
  $("#indexList").innerHTML = list.map((topic) =>
    `<a href="#${esc(topic.id)}" data-topic="${esc(topic.id)}">${esc(topic.topic)}</a>`
  ).join("");
  $("#contentsNote").textContent = list.length === DATA.length
    ? `${DATA.length} topics, in data order`
    : `${list.length} of ${DATA.length} shown`;
}

function render() {
  const list = visibleTopics();
  const candidates = list.reduce((sum, topic) => sum + topic.candidates.length, 0);
  const filtering = Boolean(state.q.trim() || state.domain);

  $("#atlas").innerHTML = list.map(topicHtml).join("");
  renderIndex(list);
  renderDomains();

  $("#resultCount").textContent = filtering
    ? `${list.length} of ${DATA.length} topics · ${candidates} videos`
    : `${DATA.length} topics · ${candidates} videos`;
  $("#clear").hidden = !filtering;

  const empty = $("#empty");
  empty.hidden = list.length > 0;
  if (!list.length) {
    const domains = [...new Set(DATA.map((topic) => topic.domain))].join(", ");
    empty.innerHTML = `<h2>Nothing matches${state.q.trim() ? ` “${esc(state.q.trim())}”` : " these filters"}.</h2>
      <p>The guide holds ${DATA.length} topics and ${DATA.reduce((sum, topic) => sum + topic.candidates.length, 0)} hand-picked videos across ${new Set(DATA.map((topic) => topic.domain)).size} domains: ${esc(domains)}.</p>
      <button class="link-btn" type="button" data-clear>Clear search and filters</button>`;
  }

  // thumbnails that fail must not leave a broken-image hole
  $$(".thumb img").forEach((img) => {
    img.addEventListener("error", () => img.remove(), { once: true });
    if (img.complete && img.naturalWidth === 0) img.remove();
  });

  paintWatch();
  observeTopics();
}

/* ---------- deep links ---------- */

function measureHeader() {
  const header = $(".top");
  if (!header) return;
  document.documentElement.style.setProperty("--header-h", `${Math.round(header.getBoundingClientRect().height)}px`);
}

function jumpToHash() {
  const id = decodeURIComponent(location.hash.replace(/^#/, ""));
  if (!id || id === "top") return false;
  const target = document.getElementById(id);
  if (!target) return false;
  measureHeader();
  target.scrollIntoView({ behavior: "smooth", block: "start" });
  target.classList.remove("flash");
  void target.offsetWidth;
  target.classList.add("flash");
  return true;
}

/* ---------- contents scrollspy ---------- */

function observeTopics() {
  if (asideObserver) asideObserver.disconnect();
  if (!("IntersectionObserver" in window)) return;
  const links = new Map($$("#indexList a").map((link) => [link.dataset.topic, link]));
  const headerHeight = Math.round($(".top").getBoundingClientRect().height);
  asideObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const link = links.get(entry.target.id);
      if (!link) continue;
      if (entry.isIntersecting) {
        for (const other of links.values()) other.removeAttribute("aria-current");
        link.setAttribute("aria-current", "true");
      }
    }
  }, { rootMargin: `-${headerHeight + 24}px 0px -62% 0px`, threshold: 0 });
  $$(".topic").forEach((topic) => asideObserver.observe(topic));
}

/* ---------- theme ---------- */

function isDark() {
  const forced = document.documentElement.dataset.theme;
  if (forced) return forced === "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function paintTheme() {
  const button = $("#themeBtn");
  const dark = isDark();
  button.textContent = dark ? "Dark" : "Light";
  button.setAttribute("aria-pressed", String(dark));
  button.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  button.title = dark ? "Switch to light theme" : "Switch to dark theme";
}

/* ---------- events ---------- */

document.addEventListener("input", (event) => {
  if (event.target.id !== "q") return;
  state.q = event.target.value;
  render();
});

document.addEventListener("change", (event) => {
  if (event.target.id !== "sort") return;
  state.sort = event.target.value;
  render();
  jumpToHash();
});

document.addEventListener("click", (event) => {
  const chip = event.target.closest("#domains [data-domain]");
  if (chip) {
    state.domain = chip.dataset.domain;
    render();
    const next = $(`[data-domain="${CSS.escape(state.domain)}"]`);
    if (next) next.focus();
    return;
  }
  const save = event.target.closest("[data-save]");
  if (save) { toggleSave(save); return; }
  const remove = event.target.closest("[data-remove]");
  if (remove) {
    watch.delete(remove.dataset.remove);
    saveWatch();
    paintWatch();
    return;
  }
  if (event.target.closest("[data-clear]") || event.target.closest("#clear")) {
    state.q = "";
    state.domain = "";
    $("#q").value = "";
    render();
    $("#q").focus();
    return;
  }
  if (event.target.closest("#watchBtn")) { openDrawer(); return; }
  if (event.target.closest("#closeDrawer") || event.target.closest("#scrim")) { closeDrawer(); return; }
  if (event.target.closest("#themeBtn")) {
    const next = isDark() ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem(THEME_KEY, next); } catch {}
    paintTheme();
    return;
  }
  const anchor = event.target.closest('a[href^="#"]');
  if (anchor) {
    const id = anchor.getAttribute("href").slice(1);
    if (id && decodeURIComponent(location.hash.slice(1)) === decodeURIComponent(id)) {
      event.preventDefault();
      jumpToHash();
    }
  }
  if (event.target.closest(".watch-actions a[href^='#']")) closeDrawer();
});

document.addEventListener("keydown", (event) => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "");
  if (event.key === "/" && !typing) {
    event.preventDefault();
    $("#q").focus();
    $("#q").select();
    return;
  }
  if (event.key === "Escape") {
    if (!$("#drawer").hidden) { event.preventDefault(); closeDrawer(); return; }
    if (document.activeElement === $("#q") || state.q) {
      $("#q").value = "";
      state.q = "";
      render();
      $("#q").blur();
    }
  }
});

window.addEventListener("hashchange", () => {
  if (!jumpToHash()) {
    if (!location.hash) window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

let resizeTimer = 0;
window.addEventListener("resize", () => {
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => {
    measureHeader();
    if (location.hash) jumpToHash();
  }, 150);
});

if ("ResizeObserver" in window) {
  const header = $(".top");
  if (header) new ResizeObserver(measureHeader).observe(header);
}

/* ---------- boot ---------- */

async function load() {
  try {
    const response = await fetch("topics.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const json = await response.json();
    const data = Array.isArray(json) ? json : json.topics;
    if (!Array.isArray(data) || data.length === 0) throw new Error("empty topics.json");
    const broken = data.find((topic) => !topic.id || !topic.topic || !Array.isArray(topic.candidates));
    if (broken) throw new Error("topics.json does not match the schema");
    DATA = data;
  } catch (error) {
    sampleMode = true;
    DATA = SAMPLE;
    const notice = $("#notice");
    notice.hidden = false;
    notice.innerHTML = `<strong>Sample data</strong> — topics.json could not be loaded (${esc(error.message)}).
      This one-topic preview is not the full guide; open the site from its folder over HTTP.`;
  }

  renderStats();
  loadWatch();
  paintTheme();
  render();
  measureHeader();

  if (sampleMode) $("#atlas").setAttribute("data-sample", "true");
  if (location.hash) requestAnimationFrame(() => jumpToHash());
}

load();
