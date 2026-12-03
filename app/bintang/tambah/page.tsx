import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import FormBintang from "@/components/FormBintang";
import { bacaSesi } from "@/lib/sesi";
import { keluar } from "@/app/masuk/actions";

export const metadata: Metadata = {
  title: "Tambah Bintang | Web Langit",
};

export default async function HalamanTambahBintang() {
  const sesi = await bacaSesi();
  if (!sesi) redirect("/masuk");

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800/80 bg-slate-900/90">
        <nav
          aria-label="Navigasi tambah bintang"
          className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6"
        >
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-bold text-white hover:text-amber-400"
          >
            <span className="text-amber-400" aria-hidden="true">✦</span>
            <span>Web Langit</span>
          </Link>
          <Link
            href="/#katalog-bintang"
            className="text-xs font-medium text-slate-300 hover:text-amber-400"
          >
            &larr; Kembali ke Katalog
          </Link>
        </nav>
      </header>

      <main id="konten" className="mx-auto max-w-2xl px-4 py-10">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h1 className="font-serif text-3xl font-normal text-white">
                Tambah Bintang ke Katalog
              </h1>
              <p className="mt-1 text-sm text-slate-400">
                Masuk sebagai <span className="text-amber-300 font-medium">{sesi.email}</span>
              </p>
            </div>
            <form action={keluar}>
              <button
                type="submit"
                className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:border-rose-500/40 hover:text-rose-300 transition-colors"
              >
                Keluar
              </button>
            </form>
          </div>

          <FormBintang />
        </div>
      </main>
    </div>
  );
}
