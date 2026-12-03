import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { dataBintang } from "@/lib/data";

interface BintangPageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return dataBintang.map((b) => ({
    id: b.id,
  }));
}

export async function generateMetadata({
  params,
}: BintangPageProps): Promise<Metadata> {
  const { id } = await params;
  const bintang = dataBintang.find((b) => b.id === id);

  if (!bintang) {
    return {
      title: "Bintang Tidak Ditemukan | Web Langit",
      description: "Informasi bintang yang Anda cari tidak tersedia di katalog.",
    };
  }

  return {
    title: `${bintang.nama} (${bintang.namaIlmiah}) — Waktu & Cara Melihat | Web Langit`,
    description: bintang.ringkasan,
  };
}

export default async function DetailBintangPage({ params }: BintangPageProps) {
  const { id } = await params;
  const bintang = dataBintang.find((b) => b.id === id);

  if (!bintang) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <a href="#konten-bintang" className="skip-link">
        Lewati ke konten utama
      </a>

      {/* Header Navigasi */}
      <header className="border-b border-slate-800/80 bg-slate-900/90 backdrop-blur-md sticky top-0 z-20">
        <nav
          aria-label="Navigasi detail bintang"
          className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6"
        >
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-white hover:text-amber-400 transition-colors"
          >
            <span className="text-amber-400 text-xl" aria-hidden="true">✦</span>
            <span>Web Langit</span>
            <span className="text-xs font-normal text-slate-400 hidden sm:inline">
              | Observasi Bintang
            </span>
          </Link>
          <div className="flex items-center gap-4 text-xs font-medium">
            <Link
              href="/#katalog-bintang"
              className="text-slate-300 hover:text-amber-400 transition-colors"
            >
              &larr; Kembali ke Katalog
            </Link>
            <Link
              href="/#jadwal-langit"
              className="hidden sm:inline rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-amber-300 hover:bg-amber-500/20"
            >
              Jadwal Langit
            </Link>
          </div>
        </nav>
      </header>

      <main id="konten-bintang" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Banner Navigasi Breadcrumb & Dynamic Route Indicator */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-900/60 px-4 py-3 text-xs text-slate-400">
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-2">
              <li>
                <Link href="/" className="hover:text-amber-400">Beranda</Link>
              </li>
              <li>/</li>
              <li>
                <Link href="/#katalog-bintang" className="hover:text-amber-400">Katalog Bintang</Link>
              </li>
              <li>/</li>
              <li className="text-amber-400 font-semibold">{bintang.nama}</li>
            </ol>
          </nav>
          <span className="font-mono text-[11px] text-slate-500">
            Route: <span className="text-amber-400/90 font-bold">/bintang/{id}</span>
          </span>
        </div>

        {/* Kartu Hero Informasi Utama Bintang */}
        <article className="overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950 p-6 shadow-2xl sm:p-10">
          <header className="border-b border-slate-800/80 pb-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-300">
                  Rasi: {bintang.rasi}
                </span>
                <span className="rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-xs text-slate-300">
                  Warna: {bintang.warna}
                </span>
              </div>
              <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-xs font-semibold text-emerald-400">
                {bintang.waktuPengamatan.faseVisibilitas}
              </span>
            </div>

            <h1 className="mt-5 font-serif text-3xl sm:text-5xl font-normal tracking-tight text-white">
              {bintang.nama}
            </h1>
            <p className="mt-1 font-mono text-sm text-amber-400/90 italic">
              {bintang.namaIlmiah}
            </p>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300">
              {bintang.ringkasan}
            </p>
          </header>

          {/* Grid Spesifikasi Fisik Astronomi */}
          <section aria-labelledby="judul-spesifikasi" className="py-8 border-b border-slate-800/80">
            <h2 id="judul-spesifikasi" className="text-xs uppercase tracking-widest text-slate-400 font-semibold mb-4">
              Data Fisik & Karakteristik Bintang
            </h2>
            <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-4">
                <dt className="text-xs text-slate-400">Kecerahan (Magnitudo)</dt>
                <dd className="mt-1 text-2xl font-bold font-serif text-amber-300">
                  {bintang.magnitudo}
                </dd>
                <p className="mt-1 text-[11px] text-slate-500">Makin kecil = makin terang</p>
              </div>

              <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-4">
                <dt className="text-xs text-slate-400">Jarak dari Bumi</dt>
                <dd className="mt-1 text-2xl font-bold font-serif text-sky-300">
                  {bintang.jarakTahunCahaya}
                </dd>
                <p className="mt-1 text-[11px] text-slate-500">Jarak tempuh cahaya</p>
              </div>

              <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-4">
                <dt className="text-xs text-slate-400">Suhu Permukaan</dt>
                <dd className="mt-1 text-2xl font-bold font-serif text-rose-300">
                  {bintang.suhu}
                </dd>
                <p className="mt-1 text-[11px] text-slate-500">Derajat Kelvin</p>
              </div>

              <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-4">
                <dt className="text-xs text-slate-400">Klasifikasi Tipe</dt>
                <dd className="mt-1 text-base font-semibold text-slate-200">
                  {bintang.tipe}
                </dd>
              </div>
            </dl>
          </section>

          {/* BAGIAN UTAMA: WAKTU KAPAN BINTANG INI TERLIHAT */}
          <section aria-labelledby="judul-waktu" className="py-8 border-b border-slate-800/80">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-amber-400 text-lg" aria-hidden="true">⏱</span>
              <h2 id="judul-waktu" className="text-xl font-bold text-white font-serif">
                Waktu Kapan Bintang Ini Terlihat di Langit
              </h2>
            </div>
            <p className="text-sm text-slate-300 mb-6">
              Panduan waktu dan posisi bagi pengamat di Indonesia untuk melihat {bintang.nama} di langit malam:
            </p>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-amber-500/20 bg-amber-950/20 p-5">
                <div className="text-xs font-semibold text-amber-400 uppercase tracking-wide">
                  Bulan Terbaik Pengamatan
                </div>
                <div className="mt-2 text-xl font-bold text-white">
                  {bintang.waktuPengamatan.bulanTerbaik}
                </div>
                <p className="mt-1 text-xs text-amber-300/80">
                  {bintang.waktuPengamatan.musim}
                </p>
              </div>

              <div className="rounded-xl border border-sky-500/20 bg-sky-950/20 p-5">
                <div className="text-xs font-semibold text-sky-400 uppercase tracking-wide">
                  Jam Puncak Observasi
                </div>
                <div className="mt-2 text-xl font-bold text-white">
                  {bintang.waktuPengamatan.jamPuncak}
                </div>
                <p className="mt-1 text-xs text-sky-300/80">
                  Waktu Indonesia Barat (WIB)
                </p>
              </div>

              <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/20 p-5">
                <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wide">
                  Arah Posisi Langit
                </div>
                <div className="mt-2 text-base font-bold text-white">
                  {bintang.waktuPengamatan.arahLangit}
                </div>
                <p className="mt-1 text-xs text-emerald-300/80">
                  Gunakan kompas atau rasi tetangga
                </p>
              </div>
            </div>

            {/* Panduan Cara Menemukan */}
            <div className="mt-6 rounded-xl border border-slate-700/80 bg-slate-900/60 p-6">
              <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wide flex items-center gap-2">
                <span>🔭</span> Cara Menemukan {bintang.nama} di Langit Malam:
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">
                {bintang.caraMenemukan}
              </p>
            </div>
          </section>

          {/* Penjelasan Lengkap & Fakta Menarik */}
          <div className="grid gap-8 py-8 lg:grid-cols-2">
            <section aria-labelledby="judul-ulasan">
              <h2 id="judul-ulasan" className="text-lg font-bold text-white font-serif mb-3">
                Ulasan Mendalam
              </h2>
              <p className="text-sm leading-relaxed text-slate-300">
                {bintang.penjelasanLengkap}
              </p>
            </section>

            <section aria-labelledby="judul-fakta" className="rounded-xl border border-slate-800 bg-slate-900/30 p-5">
              <h2 id="judul-fakta" className="text-sm font-bold text-amber-400 uppercase tracking-wide mb-2 flex items-center gap-2">
                <span>💡</span> Fakta Unik & Mitologi
              </h2>
              <p className="text-sm leading-relaxed text-slate-300">
                {bintang.faktaMenarik}
              </p>
            </section>
          </div>

          {/* Tombol Tindakan */}
          <footer className="border-t border-slate-800 pt-6 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/#katalog-bintang"
              className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors"
            >
              &larr; Lihat Semua Bintang Lainnya
            </Link>
            <Link
              href="/#jadwal-langit"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
            >
              Cek Kalender Waktu Pengamatan &rarr;
            </Link>
          </footer>
        </article>

        {/* Panel Jelajahi Bintang Lainnya (Dynamic Route Quick Switcher) */}
        <section aria-labelledby="judul-bintang-lain" className="mt-12 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
          <h2 id="judul-bintang-lain" className="text-sm font-bold uppercase tracking-wider text-slate-400">
            Jelajahi Bintang Lainnya di Katalog (Uji Parameter Dynamic Route):
          </h2>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {dataBintang.map((b) => (
              <Link
                key={b.id}
                href={`/bintang/${b.id}`}
                className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-all ${
                  b.id === id
                    ? "border-amber-400 bg-amber-400/20 text-amber-300 font-bold"
                    : "border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-700 hover:text-white"
                }`}
              >
                {b.nama}
              </Link>
            ))}
            <Link
              href="/bintang/tidak-dikenal"
              className="rounded-lg border border-rose-500/30 bg-rose-950/20 px-3.5 py-2 text-xs font-medium text-rose-400 hover:bg-rose-950/40"
            >
              Uji 404 (ID Bintang Palsu)
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/80 bg-slate-950 py-8 text-center text-xs text-slate-500">
        <p>&copy; 2026 Web Langit &mdash; Menjelajahi Rahasia Bintang dan Waktu Langit Malam</p>
      </footer>
    </div>
  );
}

