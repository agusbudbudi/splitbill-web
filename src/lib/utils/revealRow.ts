/**
 * Scrolls a row into the middle of the screen and briefly tints it, so the
 * user sees where something landed (a new item, the first incomplete row).
 * Respects prefers-reduced-motion: jumps instead of smooth-scrolling and skips
 * the flash.
 */
export function revealRow(
  row: HTMLElement | null | undefined,
  { color, flashes = 1 }: { color: string; flashes?: number },
) {
  if (!row) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  row.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  if (reduceMotion) return;
  // Missing end keyframe = back to the row's own background
  row.animate([{ backgroundColor: color, offset: 0 }, { offset: 1 }], {
    duration: 900,
    delay: 250,
    iterations: flashes,
    easing: "ease-out",
  });
}
