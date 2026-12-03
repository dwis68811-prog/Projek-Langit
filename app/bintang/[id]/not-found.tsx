import Link from "next/link";
import { dataBintang } from "@/lib/data";

export default function BintangNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 text-center text-slate-100">
      <div className="max-w-md rounded-2xl border border-rose-500/30 bg-slate-900/80 p-8 shadow-2xl backdrop-blur-md">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-500/10 border border-rose-500/30 text-3xl text-rose-400">
          ✦
        </div>
        <h1 className="mt-5 font-serif text-2xl font-bold text-white">
          Bintang Tidak Ditemukan
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Parameter ID rute bintang yang Anda cari tidak terdaftar dalam database katalog observasi langit kami.
        </p>

        <div className="mt-6 border-t border-slate-800 pt-5 text-left">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Pilih Bintang yang Tersedia:
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {dataBintang.slice(0, 6).map((b) => (
              <Link
                key={b.id}
                href={`/bintang/${b.id}`}
                className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-amber-300 hover:border-amber-400 hover:bg-slate-750 transition-colors"
              >
                {b.nama}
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

