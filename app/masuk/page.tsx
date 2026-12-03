import type { Metadata } from "next";
import Link from "next/link";
import FormMasuk from "@/components/FormMasuk";

export const metadata: Metadata = {
  title: "Masuk | Web Langit",
};

export default function HalamanMasuk() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800/80 bg-slate-900/90">
        <nav
          aria-label="Navigasi masuk"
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
            href="/"
            className="text-xs font-medium text-slate-300 hover:text-amber-400"
          >
            &larr; Beranda
          </Link>
        </nav>
      </header>

      <main id="konten" className="mx-auto max-w-md px-4 py-14">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8 shadow-xl">
          <h1 className="font-serif text-3xl font-normal text-white">Masuk</h1>
          <p className="mt-1.5 text-xs text-slate-400">
            Masuk dengan akun pengelola untuk menambahkan data bintang baru ke katalog Web Langit.
          </p>
          <FormMasuk />
        </div>
      </main>
    </div>
  );
}
