"use client";

import { useEffect } from "react";

export default function GalatKatalog({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error("galat katalog", error.digest);
  }, [error]);

  return (
    <main
      className="flex min-h-screen w-full flex-col justify-center bg-slate-950 px-6 py-16 text-slate-100"
      role="alert"
    >
      <div className="mx-auto w-full max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
          Web Langit
        </p>
        <h1 className="mt-3 font-serif text-3xl">Katalog gagal dimuat</h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">
          Periksa koneksi Anda, lalu coba lagi.
        </p>
        <button
          type="button"
          onClick={() => retry()}
          className="mt-6 w-fit rounded-lg bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-300"
        >
          Coba lagi
        </button>
      </div>
    </main>
  );
}
