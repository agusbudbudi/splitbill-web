/**
 * Placeholder for the Scan AI form. Mirrors the upload area's layout (picture,
 * heading, line of copy, camera button, tips, gallery button) so swapping in
 * the real form doesn't jump. Used while AIScanForm's code loads (next/dynamic
 * fallback) and while auth/quota initialize inside it. Kept dependency-free so
 * it ships with the page.
 */
export function AIScanFormSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Memuat Scan AI">
      <div className="flex flex-col items-center rounded-sm border border-dashed border-slate-200 bg-slate-50 px-4 py-6 animate-pulse motion-reduce:animate-none">
        <div className="h-24 w-24 rounded-xl bg-slate-200" />
        <div className="mt-3 h-5 w-32 rounded-full bg-slate-200" />
        <div className="mt-2 h-3 w-52 max-w-full rounded-full bg-slate-200/80" />
        <div className="mt-4 h-11 w-40 rounded-sm bg-slate-200" />
        <div className="mt-4 flex gap-3">
          <div className="h-3 w-14 rounded-full bg-slate-200/80" />
          <div className="h-3 w-12 rounded-full bg-slate-200/80" />
          <div className="h-3 w-20 rounded-full bg-slate-200/80" />
        </div>
      </div>
      <div className="h-12 w-full rounded-sm bg-slate-100 animate-pulse motion-reduce:animate-none" />
    </div>
  );
}
