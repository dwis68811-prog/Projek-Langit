import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { dataFenomena } from "@/lib/data";

interface FenomenaPageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return dataFenomena.map((f) => ({
    id: f.id,
  }));
}

export async function generateMetadata({
  params,
}: FenomenaPageProps): Promise<Metadata> {
  const { id } = await params;
  const fenomena = dataFenomena.find((f) => f.id === id);

  if (!fenomena) {
    return {
      title: "Fenomena Tidak Ditemukan | Web Langit",
      description: "Informasi fenomena langit yang Anda cari tidak tersedia.",
    };
  }

  return {
    title: `${fenomena.nama} — Jadwal Waktu & Panduan Observasi | Web Langit`,
    description: fenomena.ringkasan,
  };
}

export default async function DetailFenomenaPage({ params }: FenomenaPageProps) {
  const { id } = await params;
  const fenomena = dataFenomena.find((f) => f.id === id);

  if (!fenomena) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <a href="#konten-fenomena" className="skip-link">
        Lewati ke konten utama
      </a>

      <header className="border-b border-slate-800/80 bg-slate-900/90 backdrop-blur-md sticky top-0 z-20">
        <nav
          aria-label="Navigasi detail fenomena"
          className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6"
        >
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-white hover:text-amber-400 transition-colors"
          >
            <span className="text-amber-400 text-xl" aria-hidden="true">✦</span>
            <span>Web Langit</span>
            <span className="text-xs font-normal text-slate-400 hidden sm:inline">
              | Fenomena Astronomi
            </span>
          </Link>
          <div className="flex items-center gap-4 text-xs font-medium">
            <Link
              href="/#fenomena-langit"
              className="text-slate-300 hover:text-amber-400 transition-colors"
            >
              &larr; Kembali ke Daftar Fenomena
            </Link>
          </div>
        </nav>
      </header>

      <main id="konten-fenomena" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-900/60 px-4 py-3 text-xs text-slate-400">
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-2">
              <li>
                <Link href="/" className="hover:text-amber-400">Beranda</Link>
              </li>
              <li>/</li>
              <li>
                <Link href="/#fenomena-langit" className="hover:text-amber-400">Fenomena Langit</Link>
              </li>
              <li>/</li>
              <li className="text-amber-400 font-semibold">{fenomena.nama}</li>
            </ol>
          </nav>
          <span className="font-mono text-[11px] text-slate-500">
            Route: <span className="text-amber-400/90 font-bold">/fenomena/{id}</span>
          </span>
        </div>

        <article className="overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950 p-6 shadow-2xl sm:p-10">
          <header className="border-b border-slate-800/80 pb-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1 text-xs font-semibold text-sky-300">
                Kategori: {fenomena.kategori}
              </span>
              <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
                Alat: {fenomena.alatObservasi}
              </span>
            </div>

            <h1 className="mt-5 font-serif text-3xl sm:text-5xl font-normal tracking-tight text-white">
              {fenomena.nama}
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300">
              {fenomena.ringkasan}
            </p>
          </header>

          {/* Info Waktu & Panduan Observasi */}
          <section aria-labelledby="judul-jadwal-fenomena" className="py-8 border-b border-slate-800/80">
            <h2 id="judul-jadwal-fenomena" className="text-xs uppercase tracking-widest text-slate-400 font-semibold mb-4">
              Jadwal Waktu & Arah Pengamatan
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-amber-500/20 bg-amber-950/20 p-5">
                <div className="text-xs font-semibold text-amber-400 uppercase tracking-wide">
                  Waktu Puncak
                </div>
                <div className="mt-2 text-lg font-bold text-white">
                  {fenomena.tanggalPuncak}
                </div>
                <p className="mt-1 text-xs text-amber-300/80">
                  Periode Aktif: {fenomena.periodeAktif}
                </p>
              </div>

              <div className="rounded-xl border border-sky-500/20 bg-sky-950/20 p-5">
                <div className="text-xs font-semibold text-sky-400 uppercase tracking-wide">
                  Arah Pandang di Langit
                </div>
                <div className="mt-2 text-base font-bold text-white">
                  {fenomena.arahPandang}
                </div>
                <p className="mt-1 text-xs text-sky-300/80">
                  Cari area cakrawala yang tidak terhalang
                </p>
              </div>

              <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/20 p-5">
                <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wide">
                  Kebutuhan Alat
                </div>
                <div className="mt-2 text-base font-bold text-white">
                  {fenomena.alatObservasi}
                </div>
                <p className="mt-1 text-xs text-emerald-300/80">
                  Ideal pada langit gelap minim polusi cahaya
                </p>
              </div>
            </div>
          </section>

          {/* Penjelasan Ilmiah & Tips Pengamatan */}
          <div className="grid gap-8 py-8 lg:grid-cols-2 border-b border-slate-800/80">
            <section aria-labelledby="judul-penjelasan-fenomena">
              <h2 id="judul-penjelasan-fenomena" className="text-lg font-bold text-white font-serif mb-3">
                Penjelasan Ilmiah
              </h2>
              <p className="text-sm leading-relaxed text-slate-300">
                {fenomena.penjelasan}
              </p>
            </section>

            <section aria-labelledby="judul-tips" className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
              <h2 id="judul-tips" className="text-sm font-bold text-amber-400 uppercase tracking-wide mb-3 flex items-center gap-2">
                <span>⭐</span> Tips Praktis Pengamatan
              </h2>
              <ul className="space-y-2.5">
                {fenomena.tipsMelihat.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                    <span className="text-amber-400 font-bold" aria-hidden="true">&#10003;</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <footer className="pt-6 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/#fenomena-langit"
              className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors"
            >
              &larr; Lihat Semua Fenomena Langit
            </Link>
            <Link
              href="/#jadwal-langit"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
            >
              Lihat Kalender Observasi Bulanan &rarr;
            </Link>
          </footer>
        </article>

        {/* Dynamic Route Quick Switcher */}
        <section aria-labelledby="judul-fenomena-lain" className="mt-12 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
          <h2 id="judul-fenomena-lain" className="text-sm font-bold uppercase tracking-wider text-slate-400">
            Uji Dynamic Route Fenomena Lainnya:
          </h2>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {dataFenomena.map((f) => (
              <Link
                key={f.id}
                href={`/fenomena/${f.id}`}
                className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-all ${
                  f.id === id
                    ? "border-sky-400 bg-sky-400/20 text-sky-300 font-bold"
                    : "border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-700 hover:text-white"
                }`}
              >
                {f.nama}
              </Link>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/80 bg-slate-950 py-8 text-center text-xs text-slate-500">
        <p>&copy; 2026 Web Langit &mdash; Fenomena Astronomi & Pengamatan Angkasa</p>
      </footer>
    </div>
  );
}

