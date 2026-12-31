/**
 * Where to go after signing in. `?redirect=` is attacker-controlled, so only a
 * path on this site gets through: "https://…", "//…", "/\…" and "javascript:…"
 * all return null.
 */
export function getSafeRedirect(target: string | null | undefined): string | null {
  if (!target?.startsWith("/")) return null;
  const base = "http://internal.invalid";
  try {
    const url = new URL(target, base);
    const path = url.pathname + url.search + url.hash;
    return url.origin === base && !path.startsWith("//") ? path : null;
  } catch {
    return null;
  }
}

/** Keeps a safe `redirect` when moving between the login and register pages. */
export function withRedirect(path: string, redirect: string | null): string {
  if (!redirect) return path;
  return `${path}${path.includes("?") ? "&" : "?"}redirect=${encodeURIComponent(redirect)}`;
}
