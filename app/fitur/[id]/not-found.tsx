import Link from "next/link";
import { dataBintang } from "@/lib/data";

export default function FiturNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 p-6 text-center text-slate-100">
      <div className="max-w-md rounded-xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
        <h1 className="text-xl font-bold text-amber-400">Halaman Tidak Ditemukan</h1>
        <p className="mt-2 text-sm text-slate-400">
          Silakan akses katalog bintang kami melalui tautan berikut:
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {dataBintang.slice(0, 4).map((b) => (
            <Link
              key={b.id}
              href={`/bintang/${b.id}`}
              className="rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-amber-300 hover:border-amber-400"
            >
              {b.nama}
            </Link>
          ))}
        </div>
        <div className="mt-6">
          <Link
            href="/"
            className="inline-block rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
          >
            &larr; Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
