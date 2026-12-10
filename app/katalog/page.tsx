import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import KartuCuaca from "@/components/KartuCuaca";
import { dataBintang } from "@/lib/data";

export const metadata: Metadata = {
  title: "Katalog Bintang | Web Langit",
  description: "Jelajahi bintang dan waktu pengamatannya dari Indonesia.",
};

export default function HalamanKatalog() {
  return (
    <main className="min-h-screen bg-slate-950 px-4 py-8 text-slate-100 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="text-sm text-amber-300 transition-colors hover:text-amber-200"
        >
          &larr; Kembali ke beranda Web Langit
        </Link>

        <header className="mt-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
            Panduan Observasi Langit Malam
          </p>
          <h1 className="mt-2 font-serif text-4xl font-normal sm:text-5xl">
            Katalog Bintang
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
            Kenali bintang terang dan waktu terbaik untuk mengamatinya dari
            Indonesia.
          </p>
        </header>

        <section aria-label="Suhu terkini di sekitar kampus" className="mt-8">
          <Suspense
            fallback={
              <p className="rounded-xl border border-slate-700 bg-slate-900/80 p-4 text-sm text-slate-300">
                Memuat suhu kampus…
              </p>
            }
          >
            <KartuCuaca />
          </Suspense>
        </section>

        <section aria-labelledby="judul-daftar" className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="judul-daftar" className="font-serif text-2xl">
                Bintang untuk diamati
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Pilih bintang untuk membaca detail dan panduan pengamatannya.
              </p>
            </div>
            <Link
              href="/bintang/tambah"
              className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-300"
            >
              + Tambah bintang
            </Link>
          </div>

          <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {dataBintang.map((bintang) => (
              <li key={bintang.id}>
                <article className="flex h-full flex-col rounded-xl border border-slate-800 bg-slate-900/70 p-5 shadow-lg shadow-black/10">
                  <p className="text-xs font-semibold uppercase tracking-wide text-amber-300">
                    {bintang.rasi}
                  </p>
                  <h3 className="mt-3 font-serif text-2xl">
                    {bintang.nama}
                  </h3>
                  <p className="mt-1 text-xs italic text-slate-400">
                    {bintang.namaIlmiah}
                  </p>
                  <p className="mt-4 flex-1 text-sm leading-6 text-slate-300">
                    {bintang.ringkasan}
                  </p>
                  <p className="mt-4 rounded-lg bg-slate-950/70 p-3 text-xs text-slate-300">
                    Waktu terbaik: {bintang.waktuPengamatan.bulanTerbaik}
                  </p>
                  <Link
                    href={`/bintang/${bintang.id}`}
                    className="mt-4 text-sm font-semibold text-amber-300 hover:text-amber-200"
                  >
                    Lihat detail <span aria-hidden="true">&rarr;</span>
                  </Link>
                </article>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
