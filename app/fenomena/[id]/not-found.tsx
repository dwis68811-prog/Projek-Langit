import Link from "next/link";
import { dataFenomena } from "@/lib/data";

export default function FenomenaNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 text-center text-slate-100">
      <div className="max-w-md rounded-2xl border border-rose-500/30 bg-slate-900/80 p-8 shadow-2xl backdrop-blur-md">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-500/10 border border-rose-500/30 text-3xl text-rose-400">
          ☄
        </div>
        <h1 className="mt-5 font-serif text-2xl font-bold text-white">
          Fenomena Tidak Ditemukan
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Parameter ID fenomena langit yang Anda tuju tidak terdaftar di sistem.
        </p>

        <div className="mt-6 border-t border-slate-800 pt-5 text-left">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Fenomena yang Dapat Diamati:
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {dataFenomena.map((f) => (
              <Link
                key={f.id}
                href={`/fenomena/${f.id}`}
                className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-sky-300 hover:border-sky-400 hover:bg-slate-750 transition-colors"
              >
                {f.nama}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors"
          >
            &larr; Kembali ke Beranda Langit
          </Link>
        </div>
      </div>
    </div>
  );
}

