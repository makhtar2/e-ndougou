/** Squelette instantané pendant le chargement d'une page. */
export default function Loading() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6" role="status" aria-label="Chargement">
      <div className="h-4 w-40 rounded-full bg-ink/10 animate-pulse" />
      <div className="h-10 w-3/4 max-w-lg rounded-2xl bg-ink/10 animate-pulse" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="rounded-3xl bg-white border border-ink/8 overflow-hidden">
            <div className="aspect-[16/10] bg-ink/8 animate-pulse" />
            <div className="p-5 space-y-3">
              <div className="h-5 w-4/5 rounded-full bg-ink/10 animate-pulse" />
              <div className="h-4 w-2/3 rounded-full bg-ink/8 animate-pulse" />
              <div className="h-11 rounded-full bg-ink/8 animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
