"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { skemaBintang } from "@/lib/skema";
import { namaBintangSudahAda, tambahBintang } from "@/lib/data";
import { bacaSesi } from "@/lib/sesi";
import type { StatusForm } from "@/lib/status-form";

export async function simpanBintang(
  _sebelumnya: StatusForm,
  formData: FormData,
): Promise<StatusForm> {
  // 1. Pemeriksaan sesi di sisi server
  if (!(await bacaSesi())) {
    return { pesan: "Silakan masuk terlebih dahulu." };
  }

  const mentah = Object.fromEntries(formData);
  const nilai = {
    nama: String(mentah.nama ?? ""),
    namaIlmiah: String(mentah.namaIlmiah ?? ""),
    rasi: String(mentah.rasi ?? ""),
    bulanTerbaik: String(mentah.bulanTerbaik ?? ""),
    ringkasan: String(mentah.ringkasan ?? ""),
  };

  // 2. Validasi bentuk data dengan Zod 4
  const hasil = skemaBintang.safeParse(mentah);
  if (!hasil.success) {
    return {
      galat: z.flattenError(hasil.error).fieldErrors,
      pesan: "Periksa kembali isian formulir.",
      nilai,
    };
  }

  // 3. Validasi semantik (nama bintang belum terdaftar)
  if (namaBintangSudahAda(hasil.data.nama)) {
    return {
      galat: { nama: ["Nama bintang sudah dipakai entri lain"] },
      nilai,
    };
  }

  // 4. Mutasi data di dalam blok try/catch
  let id: string;
  try {
    id = tambahBintang(hasil.data).id;
  } catch (e) {
    console.error("simpanBintang gagal:", e);
    return { pesan: "Data bintang gagal disimpan. Coba lagi.", nilai };
  }

  // 5. Revalidasi dan redirect di luar blok try/catch
  revalidatePath("/");
  revalidatePath(`/bintang/${id}`);
  redirect(`/bintang/${id}`);
}
