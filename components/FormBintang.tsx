"use client";

import { useActionState } from "react";
import { simpanBintang } from "@/app/bintang/actions";
import { RASI_PILIHAN } from "@/lib/skema";
import type { StatusForm } from "@/lib/status-form";

const awal: StatusForm = {};
const kolom =
  "mt-1.5 block w-full rounded-lg border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400";

export default function FormBintang() {
  const [status, aksi, pending] = useActionState(simpanBintang, awal);
  const g = status.galat;
  const n = status.nilai;

  return (
    <form action={aksi} className="mt-6 space-y-5">
      <div>
        <label htmlFor="nama" className="block text-sm font-medium text-slate-200">
          Nama Bintang
        </label>
        <input
          id="nama"
          name="nama"
          type="text"
          required
          minLength={3}
          maxLength={80}
          defaultValue={n?.nama}
          placeholder="Contoh: Altair (Elang)"
          className={kolom}
          aria-invalid={!!g?.nama}
          aria-describedby="galat-nama"
        />
        <p id="galat-nama" className="mt-1 text-xs text-rose-400">
          {g?.nama?.[0]}
        </p>
      </div>

      <div>
        <label
          htmlFor="namaIlmiah"
          className="block text-sm font-medium text-slate-200"
        >
          Nama Ilmiah
        </label>
        <input
          id="namaIlmiah"
          name="namaIlmiah"
          type="text"
          required
          minLength={3}
          maxLength={80}
          defaultValue={n?.namaIlmiah}
          placeholder="Contoh: Alpha Aquilae"
          className={kolom}
          aria-invalid={!!g?.namaIlmiah}
          aria-describedby="galat-namaIlmiah"
        />
        <p id="galat-namaIlmiah" className="mt-1 text-xs text-rose-400">
          {g?.namaIlmiah?.[0]}
        </p>
      </div>

      <div>
        <label htmlFor="rasi" className="block text-sm font-medium text-slate-200">
          Rasi Bintang
        </label>
        <select
          id="rasi"
          name="rasi"
          required
          key={n?.rasi ?? "awal"}
          defaultValue={n?.rasi ?? ""}
          className={kolom}
          aria-invalid={!!g?.rasi}
          aria-describedby="galat-rasi"
        >
          <option value="" disabled>
            Pilih rasi bintang
          </option>
          {RASI_PILIHAN.map((rasi) => (
            <option key={rasi} value={rasi}>
              {rasi}
            </option>
          ))}
        </select>
        <p id="galat-rasi" className="mt-1 text-xs text-rose-400">
          {g?.rasi?.[0]}
        </p>
      </div>

      <div>
        <label
          htmlFor="bulanTerbaik"
          className="block text-sm font-medium text-slate-200"
        >
          Bulan Pengamatan Terbaik
        </label>
        <input
          id="bulanTerbaik"
          name="bulanTerbaik"
          type="text"
          required
          minLength={3}
          maxLength={60}
          defaultValue={n?.bulanTerbaik}
          placeholder="Contoh: Juli hingga Oktober"
          className={kolom}
          aria-invalid={!!g?.bulanTerbaik}
          aria-describedby="galat-bulanTerbaik"
        />
        <p id="galat-bulanTerbaik" className="mt-1 text-xs text-rose-400">
          {g?.bulanTerbaik?.[0]}
        </p>
      </div>

      <div>
        <label
          htmlFor="ringkasan"
          className="block text-sm font-medium text-slate-200"
        >
          Ringkasan Bintang
        </label>
        <textarea
          id="ringkasan"
          name="ringkasan"
          required
          minLength={10}
          maxLength={300}
          rows={4}
          defaultValue={n?.ringkasan}
          placeholder="Tuliskan deskripsi singkat karakteristik dan keunikan bintang..."
          className={kolom}
          aria-invalid={!!g?.ringkasan}
          aria-describedby="galat-ringkasan"
        />
        <p id="galat-ringkasan" className="mt-1 text-xs text-rose-400">
          {g?.ringkasan?.[0]}
        </p>
      </div>

      <label className="flex items-center gap-2.5 text-sm text-slate-200 cursor-pointer">
        <input
          type="checkbox"
          name="tersedia"
          defaultChecked
          className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-amber-500"
        />
        Tersedia diamati dengan mata telanjang
      </label>

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-60 transition-colors"
      >
        {pending ? "Menyimpan..." : "Simpan Bintang"}
      </button>

      <p role="status" aria-live="polite" className="text-sm text-amber-300">
        {status.pesan}
      </p>
    </form>
  );
}
