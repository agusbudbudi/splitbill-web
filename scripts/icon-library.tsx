/**
 * Builds the "SplitBill Icon Library" artifact page from
 * src/components/illustrations/registry.tsx.
 *
 * Usage:
 *   NODE_PATH=$PWD/node_modules npx tsx --tsconfig tsconfig.json \
 *     scripts/icon-library.tsx > <scratchpad>/icon-library.html
 * then republish that file to the library's artifact URL (see the
 * splitbill-spot-illustration skill). Fails on duplicate or malformed ids.
 */
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ICONS, validateRegistry, type IconEntry } from "@/components/illustrations/registry";

(globalThis as unknown as { React: typeof React }).React = React;

validateRegistry();

let renderCount = 0;
/** Static SVG for one icon: no Tailwind class, unique gradient ids per render. */
function svgFor(entry: IconEntry, px?: number) {
  let markup = renderToStaticMarkup(entry.render(""));
  if (!markup.includes(`data-icon="${entry.id}"`)) {
    throw new Error(`${entry.component} does not render data-icon="${entry.id}"`);
  }
  renderCount += 1;
  const suffix = `-r${renderCount}`;
  const ids = [...markup.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
  for (const id of ids) {
    markup = markup.split(`id="${id}"`).join(`id="${id}${suffix}"`).split(`url(#${id})`).join(`url(#${id}${suffix})`);
  }
  markup = markup.replace(/\sclass="[^"]*"/, "");
  if (px) markup = markup.replace("<svg ", `<svg width="${px}" height="${px}" `);
  return markup;
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const HUE_LABEL: Record<string, string> = { blue: "Biru", amber: "Amber", green: "Hijau", violet: "Ungu", royal: "Royal" };
const TIER_LABEL = { mini: "Mini icon", spot: "Spot illustration" } as const;

function card(e: IconEntry) {
  const sizes = e.tier === "mini" ? [24, 32, 48] : [64, 96];
  const importLine = `import { ${e.component} } from "${e.importPath}";`;
  const usage =
    e.tier === "mini"
      ? `<${e.component} className="w-8 h-8"${e.hue ? ` hue="${e.hue}"` : ""} />`
      : `<${e.component} className="w-24 h-24" />`;
  const search = [e.id, e.name, e.component, e.description, ...e.tags].join(" ").toLowerCase();
  return `
  <article class="card" data-tier="${e.tier}" data-search="${esc(search)}" id="${e.id}">
    <div class="well well-${e.tier}">
      <div class="hero">${svgFor(e)}</div>
      <div class="sizes">${sizes
        .map((s) => `<figure><div style="width:${s}px;height:${s}px">${svgFor(e)}</div><figcaption>${s}</figcaption></figure>`)
        .join("")}</div>
    </div>
    <div class="body">
      <div class="headline">
        <h3>${esc(e.name)}</h3>
        <span class="tier tier-${e.tier}">${TIER_LABEL[e.tier]}</span>
      </div>
      <button type="button" class="id" data-copy="${e.id}" aria-label="Salin id ${e.id}">
        <code>${e.id}</code><span class="copy-hint">Salin</span>
      </button>
      <p class="desc">${esc(e.description)}</p>
      <dl class="meta">
        <div><dt>Komponen</dt><dd><code>${e.component}</code></dd></div>
        ${e.hue ? `<div><dt>Hue</dt><dd><span class="hue hue-${e.hue}"></span>${HUE_LABEL[e.hue]} <code>${e.hue}</code></dd></div>` : ""}
        <div><dt>Dipakai di</dt><dd><ul>${e.usedIn.map((u) => `<li>${esc(u)}</li>`).join("")}</ul></dd></div>
        <div><dt>Ditambahkan</dt><dd class="num">${e.addedOn}</dd></div>
      </dl>
      <div class="tags">${e.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
      <div class="actions">
        <button type="button" class="btn" data-copy="${esc(importLine)}">Salin import</button>
        <button type="button" class="btn" data-copy="${esc(usage)}">Salin JSX</button>
        <button type="button" class="btn" data-copy="${esc(svgFor(e, e.tier === "mini" ? 24 : 120))}">Salin SVG</button>
      </div>
    </div>
  </article>`;
}

const mini = ICONS.filter((e) => e.tier === "mini");
const spot = ICONS.filter((e) => e.tier === "spot");

const html = `<title>SplitBill Icon Library</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500&display=swap">
<style>
/* Layout: one column of tier sections, cards in an auto-fill grid; previews sit on a fixed light well because the icons are drawn for light surfaces. */
:root {
  --bg: #F3F6FA;
  --surface: #FFFFFF;
  --well: #F6F8FB;
  --fg: #142033;
  --muted: #5B6B80;
  --line: #E1E8F0;
  --accent: #479FEA;
  --accent-ink: #1F6FBF;
  --accent-soft: #E3F1FD;
  --font-display: "Plus Jakarta Sans", system-ui, -apple-system, "Segoe UI", sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --bg: #0E1520; --surface: #162131; --well: #F6F8FB; --fg: #E6EDF6; --muted: #93A3B8;
    --line: #243348; --accent: #5CB0F2; --accent-ink: #8CC8F7; --accent-soft: #19324D; color-scheme: dark;
  }
}
:root[data-theme="dark"] {
  --bg: #0E1520; --surface: #162131; --well: #F6F8FB; --fg: #E6EDF6; --muted: #93A3B8;
  --line: #243348; --accent: #5CB0F2; --accent-ink: #8CC8F7; --accent-soft: #19324D; color-scheme: dark;
}
* { box-sizing: border-box; }
body {
  background: var(--bg); color: var(--fg); font-family: var(--font-display); font-size: 14px; line-height: 1.5;
  padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px));
  padding-block: 28px 48px;
}
.wrap { max-width: 1120px; margin: 0 auto; display: flex; flex-direction: column; gap: 28px; }
code, .num { font-family: var(--font-mono); font-size: 12px; }
.num { font-variant-numeric: tabular-nums; }

header.top { display: flex; flex-direction: column; gap: 10px; }
.eyebrow { font-size: 12px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: var(--accent-ink); margin: 0; }
h1 { font-size: clamp(26px, 4vw, 36px); font-weight: 800; letter-spacing: -.02em; margin: 0; text-wrap: balance; }
.lede { margin: 0; max-width: 62ch; color: var(--muted); font-size: 15px; }
.stats { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 4px; }
.stats span { background: var(--surface); border: 1px solid var(--line); border-radius: 999px; padding: 4px 12px; font-size: 12px; font-weight: 600; }

.toolbar { position: sticky; top: env(safe-area-inset-top, 0px); z-index: 5; display: flex; flex-wrap: wrap; gap: 10px; align-items: center;
  background: var(--bg); padding-block: 10px; border-bottom: 1px solid var(--line); }
body::before { content: ""; position: fixed; inset: 0 0 auto; height: env(safe-area-inset-top, 0px); z-index: 10; background: var(--bg); }
.search { flex: 1 1 260px; min-width: 0; height: 44px; border-radius: 10px; border: 1px solid var(--line); background: var(--surface); color: var(--fg);
  font: inherit; font-size: 15px; padding: 0 14px; }
.search:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
.filters { display: flex; gap: 4px; background: var(--surface); border: 1px solid var(--line); border-radius: 10px; padding: 4px; }
.filters button { height: 34px; padding: 0 12px; border: 0; border-radius: 7px; background: transparent; color: var(--muted); font: inherit; font-weight: 600; font-size: 13px; cursor: pointer; }
.filters button[aria-pressed="true"] { background: var(--accent-soft); color: var(--accent-ink); }
.filters button:focus-visible, .btn:focus-visible, .id:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

section.tier-section { display: flex; flex-direction: column; gap: 14px; }
.section-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px 14px; }
.section-head h2 { font-size: 20px; font-weight: 800; margin: 0; letter-spacing: -.01em; }
.section-head p { margin: 0; color: var(--muted); font-size: 13px; max-width: 70ch; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 14px; }

.card { background: var(--surface); border: 1px solid var(--line); border-radius: 14px; overflow: hidden; display: flex; flex-direction: column; min-width: 0; }
.card:target { outline: 2px solid var(--accent); outline-offset: 2px; }
.well { background: var(--well); display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 18px 20px; border-bottom: 1px solid var(--line); }
.hero { width: 72px; height: 72px; flex-shrink: 0; }
.well-spot .hero { width: 120px; height: 120px; }
.hero svg, .sizes svg { width: 100%; height: 100%; display: block; }
.sizes { display: flex; align-items: flex-end; gap: 12px; }
.sizes figure { margin: 0; display: flex; flex-direction: column; align-items: center; gap: 4px; }
.sizes figcaption { font-family: var(--font-mono); font-size: 10px; color: #6B7A8F; }

.body { padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.headline { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.headline h3 { margin: 0; font-size: 16px; font-weight: 700; }
.tier { font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 999px; white-space: nowrap; }
.tier-mini { background: var(--accent-soft); color: var(--accent-ink); }
.tier-spot { background: var(--bg); color: var(--muted); border: 1px solid var(--line); }
.id { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; min-height: 40px; padding: 0 12px; border: 1px dashed var(--line);
  border-radius: 9px; background: var(--bg); color: var(--fg); cursor: pointer; font: inherit; text-align: left; }
.id code { font-size: 13px; overflow-wrap: anywhere; }
.copy-hint { font-size: 12px; font-weight: 600; color: var(--accent-ink); white-space: nowrap; }
.desc { margin: 0; color: var(--muted); font-size: 13px; }
.meta { margin: 0; display: grid; gap: 6px; }
.meta div { display: grid; grid-template-columns: 92px 1fr; gap: 8px; align-items: start; }
.meta dt { color: var(--muted); font-size: 12px; font-weight: 600; }
.meta dd { margin: 0; font-size: 13px; min-width: 0; overflow-wrap: anywhere; }
.meta ul { margin: 0; padding-left: 16px; }
.hue { display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 6px; vertical-align: -1px; }
.hue-blue { background: linear-gradient(135deg, #8CC8F7, #3B8FE0); }
.hue-amber { background: linear-gradient(135deg, #FFD37A, #F59E0B); }
.hue-green { background: linear-gradient(135deg, #6EE7B7, #0EA371); }
.hue-violet { background: linear-gradient(135deg, #C4B5FD, #7C4DFF); }
.hue-royal { background: linear-gradient(135deg, #5F72FF, #3326C9); }
.tags { display: flex; flex-wrap: wrap; gap: 6px; }
.tags span { font-size: 11px; font-weight: 600; color: var(--muted); background: var(--bg); border-radius: 6px; padding: 2px 7px; }
.actions { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 2px; }
.btn { height: 34px; padding: 0 12px; border-radius: 8px; border: 1px solid var(--line); background: var(--surface); color: var(--fg); font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; }
.btn:hover, .id:hover { border-color: var(--accent); }

.empty { text-align: center; padding: 40px 16px; color: var(--muted); background: var(--surface); border: 1px dashed var(--line); border-radius: 14px; }
.guide { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px; }
.panel { background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 18px; min-width: 0; }
.panel h2 { font-size: 16px; margin: 0 0 10px; }
.panel ol, .panel ul { margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; }
.panel code { overflow-wrap: anywhere; }
.toast { position: fixed; left: 50%; bottom: calc(20px + env(safe-area-inset-bottom, 0px)); transform: translateX(-50%); background: var(--fg); color: var(--bg);
  padding: 10px 16px; border-radius: 10px; font-size: 13px; font-weight: 600; z-index: 20; }
@media (prefers-reduced-motion: no-preference) { .card { transition: border-color .15s; } }
</style>

<div class="wrap">
  <header class="top">
    <p class="eyebrow">SplitBill design assets</p>
    <h1>SplitBill Icon Library</h1>
    <p class="lede">Semua custom icon dan spot illustration SplitBill. Cari dulu di sini sebelum menggambar icon baru: kalau ada yang maknanya sama, pakai ulang id-nya.</p>
    <div class="stats">
      <span class="num">${ICONS.length} total</span>
      <span class="num">${mini.length} mini icon</span>
      <span class="num">${spot.length} spot illustration</span>
    </div>
  </header>

  <div class="toolbar" role="search">
    <input id="q" class="search" type="search" placeholder="Cari id, nama, atau tag (mis. struk, diskon, kamera)" aria-label="Cari icon" autocomplete="off">
    <div class="filters" role="group" aria-label="Filter tier">
      <button type="button" data-filter="all" aria-pressed="true">Semua</button>
      <button type="button" data-filter="mini" aria-pressed="false">Mini icon</button>
      <button type="button" data-filter="spot" aria-pressed="false">Spot</button>
    </div>
  </div>

  <section class="tier-section" data-section="mini">
    <div class="section-head">
      <h2>Mini icon</h2>
      <p>24 x 24, solid bergradasi per hue, detail putih, tanpa outline. Untuk tile, baris list, dan tombol (24 sampai 36px).</p>
    </div>
    <div class="grid">${mini.map(card).join("")}</div>
  </section>

  <section class="tier-section" data-section="spot">
    <div class="section-head">
      <h2>Spot illustration</h2>
      <p>120 x 120, solid bergradasi multi-warna (maks 3 hue, subjek biru), detail putih, tanpa outline, komposisi persegi. Untuk empty state, sukses, dan area upload (64px ke atas).</p>
    </div>
    <div class="grid">${spot.map(card).join("")}</div>
  </section>

  <p class="empty" id="empty" hidden>Tidak ada icon yang cocok. Kalau memang belum ada, buat icon baru dan tambahkan ke library dengan id unik.</p>

  <div class="guide">
    <div class="panel">
      <h2>Aturan id</h2>
      <ul>
        <li>Format <code>sb-&lt;tier&gt;-&lt;subjek&gt;[-&lt;varian&gt;]</code>, huruf kecil, kebab-case.</li>
        <li>Tier: <code>mini</code> atau <code>spot</code>, harus sesuai jenis icon.</li>
        <li>Unik, tidak pernah dipakai ulang, tidak diganti setelah terbit.</li>
        <li>Id yang sama tertulis di SVG sebagai <code>data-icon</code>.</li>
      </ul>
    </div>
    <div class="panel">
      <h2>Menambah icon baru</h2>
      <ol>
        <li>Cari di library ini; pakai ulang kalau maknanya sama.</li>
        <li>Buat komponen sesuai skill <code>splitbill-spot-illustration</code>.</li>
        <li>Daftarkan di <code>src/components/illustrations/registry.tsx</code> dengan id unik.</li>
        <li>Jalankan <code>scripts/icon-library.tsx</code> (menolak id dobel), lalu terbitkan ulang ke artifact yang sama.</li>
      </ol>
    </div>
  </div>
</div>

<div class="toast" id="toast" role="status" aria-live="polite" hidden></div>

<script>
(() => {
  const q = document.getElementById("q");
  const cards = [...document.querySelectorAll(".card")];
  const sections = [...document.querySelectorAll(".tier-section")];
  const empty = document.getElementById("empty");
  const toast = document.getElementById("toast");
  let tier = "all";
  try { tier = localStorage.getItem("sb-icon-tier") || "all"; } catch (e) {}

  function apply() {
    const term = q.value.trim().toLowerCase();
    let shown = 0;
    cards.forEach((c) => {
      const ok = (tier === "all" || c.dataset.tier === tier) && (!term || c.dataset.search.includes(term));
      c.hidden = !ok;
      if (ok) shown++;
    });
    sections.forEach((s) => { s.hidden = !s.querySelector(".card:not([hidden])"); });
    empty.hidden = shown > 0;
    document.querySelectorAll("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === tier)));
  }

  document.querySelectorAll("[data-filter]").forEach((b) => b.addEventListener("click", () => {
    tier = b.dataset.filter;
    try { localStorage.setItem("sb-icon-tier", tier); } catch (e) {}
    apply();
  }));
  q.addEventListener("input", apply);

  let timer;
  function say(msg) {
    toast.textContent = msg; toast.hidden = false;
    clearTimeout(timer); timer = setTimeout(() => { toast.hidden = true; }, 1600);
  }
  document.addEventListener("click", (ev) => {
    const btn = ev.target.closest("[data-copy]");
    if (!btn) return;
    const text = btn.dataset.copy;
    const done = () => say("Disalin");
    const fallback = () => {
      const ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      say("Tekan Ctrl/Cmd+C untuk menyalin");
      setTimeout(() => ta.remove(), 4000);
    };
    try { navigator.clipboard.writeText(text).then(done, fallback); } catch (e) { fallback(); }
  });

  apply();
})();
</script>
`;

process.stdout.write(html);
