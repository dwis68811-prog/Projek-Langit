import { z } from "zod";

export const RASI_PILIHAN = [
  "Orion",
  "Canis Major",
  "Carina",
  "Scorpius",
  "Lyra",
  "Ursa Minor",
  "Taurus",
  "Lainnya",
] as const;

export const skemaBintang = z.object({
  nama: z
    .string()
    .trim()
    .min(3, "Nama bintang minimal 3 karakter")
    .max(80, "Nama bintang maksimal 80 karakter"),
  namaIlmiah: z
    .string()
    .trim()
    .min(3, "Nama ilmiah minimal 3 karakter")
    .max(80, "Nama ilmiah maksimal 80 karakter"),
  rasi: z.enum(RASI_PILIHAN, {
    error: "Pilih salah satu rasi bintang",
  }),
  bulanTerbaik: z
    .string()
    .trim()
    .min(3, "Bulan pengamatan minimal 3 karakter")
    .max(60, "Bulan pengamatan maksimal 60 karakter"),
  ringkasan: z
    .string()
    .trim()
    .min(10, "Ringkasan minimal 10 karakter")
    .max(300, "Ringkasan maksimal 300 karakter"),
  tersedia: z.stringbool().default(false),
});

export type MasukanBintang = z.infer<typeof skemaBintang>;

export const skemaMasuk = z.object({
  email: z.email("Format email tidak valid"),
  kataSandi: z.string().min(8, "Kata sandi minimal 8 karakter"),
});

export type MasukanMasuk = z.infer<typeof skemaMasuk>;
