export default function MemuatKatalog() {
  return (
    <main
      className="min-h-screen bg-slate-950 px-4 py-8 sm:px-6"
      aria-busy="true"
    >
      <div className="mx-auto max-w-6xl" aria-hidden="true">
        <div className="h-4 w-44 animate-pulse rounded bg-slate-800" />
        <div className="mt-8 h-3 w-56 animate-pulse rounded bg-slate-800" />
        <div className="mt-3 h-12 w-72 animate-pulse rounded bg-slate-800" />
        <div className="mt-4 h-5 max-w-xl animate-pulse rounded bg-slate-800" />
        <div className="mt-8 h-14 animate-pulse rounded-xl bg-slate-900" />
        <div className="mt-10 h-8 w-64 animate-pulse rounded bg-slate-800" />
        <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <li
              key={item}
              className="h-64 animate-pulse rounded-xl border border-slate-800 bg-slate-900/70"
            />
          ))}
        </ul>
      </div>
      <p className="sr-only">Memuat katalog…</p>
    </main>
  );
}
