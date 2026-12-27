/**
 * Renders every spot illustration in src/components/illustrations/spot/ into
 * one static HTML page, with each one's content bounding box drawn in red and
 * listed in a table (width, height, center, and whether it passes the square
 * rule from .claude/skills/splitbill-spot-illustration/SKILL.md).
 *
 * Usage:
 *   NODE_PATH=$PWD/node_modules npx tsx --tsconfig tsconfig.json \
 *     scripts/spot-preview.tsx > /tmp/spots.html
 * then open the file (serve it, e.g. `python3 -m http.server`, for Chrome).
 */
import React from "react";
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";

(globalThis as unknown as { React: typeof React }).React = React;

const SPOT_DIR = path.join(process.cwd(), "src/components/illustrations/spot");

async function main() {
  const files = fs
    .readdirSync(SPOT_DIR)
    .filter((f) => f.endsWith("Spot.tsx"))
    .sort();

  const figures: string[] = [];
  for (const file of files) {
    const name = file.replace(/\.tsx$/, "");
    const mod = await import(path.join(SPOT_DIR, file));
    const Component = mod[name] as React.ComponentType<{ className?: string }>;
    if (!Component) continue;
    const svg = renderToStaticMarkup(<Component className="" />);
    figures.push(
      `<figure data-name="${name}"><div class="frame">${svg}</div><div class="sizes">${svg}${svg}</div><figcaption>${name}</figcaption></figure>`,
    );
  }

  process.stdout.write(`<!doctype html><meta charset="utf-8"><title>Spot preview</title>
<style>
  body{margin:0;padding:24px;font:12px/1.4 system-ui,sans-serif;color:#334155;background:#fff}
  .grid{display:flex;flex-wrap:wrap;gap:24px}
  figure{margin:0}
  .frame{outline:1px dashed #cbd5e1;display:inline-block}
  .frame svg{width:200px;height:200px;display:block}
  .sizes{display:flex;gap:12px;align-items:end;margin-top:8px}
  .sizes svg:nth-child(1){width:96px;height:96px}
  .sizes svg:nth-child(2){width:64px;height:64px}
  table{border-collapse:collapse;margin-top:24px}
  td,th{border:1px solid #e2e8f0;padding:4px 8px;text-align:left}
  .fail{color:#e11d48;font-weight:700}
</style>
<div class="grid">${figures.join("")}</div>
<table id="report"><tr><th>Spot</th><th>bbox (w x h)</th><th>center</th><th>square?</th></tr></table>
<script>
  // Square rule: |w - h| <= 8 and center within 3 units of (60, 60).
  for (const fig of document.querySelectorAll("figure")) {
    const svg = fig.querySelector(".frame svg");
    const b = svg.getBBox();
    const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
    const ok = Math.abs(b.width - b.height) <= 8 && Math.abs(cx - 60) <= 3 && Math.abs(cy - 60) <= 3;
    const r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    for (const [k, v] of Object.entries({ x: b.x, y: b.y, width: b.width, height: b.height, fill: "none", stroke: "#f43f5e", "stroke-width": 0.5 })) r.setAttribute(k, v);
    svg.appendChild(r);
    document.getElementById("report").insertAdjacentHTML("beforeend",
      "<tr><td>" + fig.dataset.name + "</td><td>" + b.width.toFixed(0) + " x " + b.height.toFixed(0) +
      "</td><td>" + cx.toFixed(0) + ", " + cy.toFixed(0) + "</td><td class='" + (ok ? "" : "fail") + "'>" + (ok ? "ya" : "TIDAK") + "</td></tr>");
  }
</script>`);
}

main();
