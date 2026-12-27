import * as React from "react";
import { HUES, type HueName } from "./tokens";

/**
 * One diagonal gradient per hue, with ids unique to this render (useId), so a
 * spot illustration can mix several hues and still be rendered many times.
 *
 *   const g = useHueGradients(["blue", "green"]);
 *   <SpotIllustration ...>{g.defs}<path fill={g.fill("blue")} /></SpotIllustration>
 *
 * Gradients use objectBoundingBox, so every shape gets its own light -> deep
 * ramp. A shape with zero height or width (a straight <line>) cannot use one:
 * draw it as a thin rounded <rect> instead.
 */
export function useHueGradients<H extends HueName>(hues: readonly H[]) {
  const base = React.useId().replace(/:/g, "");
  const id = (hue: H) => `hue-${base}-${hue}`;
  const defs = (
    <defs>
      {hues.map((hue) => (
        <linearGradient key={hue} id={id(hue)} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor={HUES[hue].from} />
          <stop offset="1" stopColor={HUES[hue].to} />
        </linearGradient>
      ))}
    </defs>
  );
  return { defs, fill: (hue: H) => `url(#${id(hue)})` };
}
