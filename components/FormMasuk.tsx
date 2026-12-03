"use client";

import { useActionState } from "react";
import { masuk } from "@/app/masuk/actions";
import type { StatusForm } from "@/lib/status-form";

const awal: StatusForm = {};
const kolom =
  "mt-1.5 block w-full rounded-lg border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400";

export default function FormMasuk() {
  const [status, aksi, pending] = useActionState(masuk, awal);
  const g = status.galat;
  const n = status.nilai;

  return (
    <form action={aksi} className="mt-6 space-y-4">
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-slate-200">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          defaultValue={n?.email}
          placeholder="pengelola@weblangit.ac.id"
          className={kolom}
          aria-invalid={!!g?.email}
          aria-describedby="galat-email"
        />
        <p id="galat-email" className="mt-1 text-xs text-rose-400">
          {g?.email?.[0]}
        </p>
      </div>

      <div>
        <label
          htmlFor="kataSandi"
          className="block text-sm font-medium text-slate-200"
        >
          Kata sandi
        </label>
        <input
          id="kataSandi"
          name="kataSandi"
          type="password"
          autoComplete="current-password"
          className={kolom}
          aria-invalid={!!g?.kataSandi}
          aria-describedby="galat-sandi"
        />
        <p id="galat-sandi" className="mt-1 text-xs text-rose-400">
          {g?.kataSandi?.[0]}
        </p>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-60 transition-colors"
      >
        {pending ? "Memeriksa..." : "Masuk"}
      </button>

      <p role="status" aria-live="polite" className="text-sm text-rose-400">
        {status.pesan}
      </p>
    </form>
  );
}
