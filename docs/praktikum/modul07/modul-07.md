# Dokumen Teknis Modul 7 — Debugging dan Telaah Kode

**Nama/NIM :** DWI SETIAWAN / 105224015  
**Repositori :** [105224015-prakweb-dwi-modul2](https://github.com/dwis68811-prog/105224015-prakweb-dwi-modul2) — folder `tugas3`  
**Pull request :** https://github.com/dwis68811-prog/105224015-prakweb-dwi-modul2/pull/3 (`praktikum/modul-07` ke `main`)

---

## 1. Lingkungan dan Konfigurasi Debugger

### Lingkungan Sistem
- **Node.js :** v24.21.0 LTS
- **Next.js :** 16.4.2
- **Prisma ORM :** 7.x (adapter `@prisma/adapter-pg` / PostgreSQL 18)
- **Zod :** 4.x
- **Peramban :** Google Chrome (Versi stabil terbaru) & React Developer Tools
- **Hash Commit Awal :** `e265d15` (Branch: `praktikum/modul-07`)

### Konfigurasi `.vscode/launch.json`
Berkas konfigurasi debugger Visual Studio Code ditempatkan pada `.vscode/launch.json` untuk mengintegrasikan Node.js Inspector dengan Next.js App Router (baik Server-side, Client-side Chrome, maupun gabungan Full-stack):

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Next.js: debug server-side",
      "type": "node-terminal",
      "request": "launch",
      "command": "npm run dev -- --inspect"
    },
    {
      "name": "Next.js: debug client-side",
      "type": "chrome",
      "request": "launch",
      "url": "http://localhost:3000"
    },
    {
      "name": "Next.js: debug full stack",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/node_modules/next/dist/bin/next",
      "runtimeArgs": ["--inspect"],
      "skipFiles": ["<node_internals>/**"],
      "serverReadyAction": {
        "action": "debugWithChrome",
        "killOnServerStop": true,
        "pattern": "- Local:.+(https?://.+)",
        "uriFormat": "%s",
        "webRoot": "${workspaceFolder}"
      }
    }
  ]
}
```

### Konfigurasi Log Query Prisma (`lib/prisma.ts`)
Pencatatan query SQL Prisma diaktifkan untuk memeriksa eksekusi query pada lapisan basis data secara transparan di terminal pengembang:

```typescript
import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const g = globalThis as unknown as { prisma?: PrismaClient };
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

export const prisma =
  g.prisma ??
  new PrismaClient({
    adapter,
    // Modul 7: Tampilkan query SQL, warning, dan error di terminal
    log: ["query", "warn", "error"],
  });

if (process.env.NODE_ENV !== "production") g.prisma = prisma;
```

### Bukti Debugger Berhenti di Server Component
Ketika breakpoint dipasang pada baris query data di Server Component (`app/katalog/page.tsx`), lalu rute `http://localhost:3000/katalog` diakses melalui browser:
1. Eksekusi berhenti tepat pada baris breakpoint sebelum merender UI.
2. Status bar VS Code berubah warna menjadi jingga/oranye (tanda debugger aktif terhubung ke `ws://127.0.0.1:9229`).
3. Panel **Variables** menampilkan frame lokal data item dari basis data.
4. Panel **Call Stack** menunjukkan rantai pemanggilan Server Component Next.js.
5. Setelah tombol **Continue (F5)** ditekan, halaman browser selesai dimuat dan terminal mencetak log `prisma:query SELECT ...`.

---

## 2. Daftar Galat

| No | Issue | Gejala | Lapisan | Akar Penyebab | Commit Perbaikan |
|:--:|:------|:-------|:--------|:--------------|:-----------------|
| 1 | **#11** | Status ketersediaan item tidak dapat diubah menjadi "Tidak tersedia" (selalu bernilai true). | Server (Validasi Masukan Zod) | `z.coerce.boolean()` mengevaluasi string non-kosong `"false"` sebagai `Boolean("false") === true`. | `fix(item): status tersedia selalu true akibat z.coerce.boolean (#11)` |
| 2 | **#12** | Hapus item tanpa ulasan tidak redirect ke `/katalog`; terminal mencetak `"Gagal menghapus"` meskipun data di database terhapus. | Server (Server Action Control Flow) | `redirect()` melempar galat khusus `NEXT_REDIRECT` yang tertangkap oleh blok `try/catch` internal. | `fix(item): redirect tertelan dan P2003 saat hapus item (#12, #13)` |
| 3 | **#13** | Hapus item yang memiliki relasi ulasan gagal tanpa pesan error jelas ke pengguna (pesan generik di terminal). | Basis Data & Exception Handling | Pelanggaran foreign key Prisma (`P2003`) ditelan blok `catch` kosong, melanggar OWASP A10. | `fix(item): redirect tertelan dan P2003 saat hapus item (#12, #13)` |
| 4 | **#14** | Teks penghitung karakter `"280 karakter tersisa"` pada formulir ulasan tidak berkurang saat pengguna mengetik. | Klien (React State & Effect Antipattern) | Penggunaan state duplikat `sisa` dan `useEffect` dengan dependency array kosong `[]` sehingga efek tidak berjalan ulang saat input berubah. | `fix(ulasan): sisa karakter dihitung saat render (#14)` |

---

## 3. Catatan Penelusuran

### 3.1. Galat 1: Status Ketersediaan Tidak Pernah Berubah (Issue #11)

#### Langkah Reproduksi (Salin dari Issue #11)
- **Lingkungan :** Node.js 24 LTS, Next.js 16.4.2, Google Chrome, branch `praktikum/modul-07` (commit `e265d15`).
- **Data Awal :** Item ID 1 berstatus `tersedia: true` (hasil seed database).
- **Langkah-langkah :**
  1. Jalankan konfigurasi debugging `"Next.js: debug server-side"` di VS Code.
  2. Buka URL `http://localhost:3000/katalog/1/edit` di peramban.
  3. Pada menu dropdown **Ketersediaan**, pilih opsi `"Tidak tersedia"`.
  4. Klik tombol **Simpan**, lalu buka halaman detail `http://localhost:3000/katalog/1`.
- **Hasil yang Diharapkan :** Kartu item menampilkan label status *"Sementara tidak tersedia"*, dan kolom `tersedia` pada basis data bernilai `false`.
- **Hasil Aktual :** Item tetap berstatus *"Tersedia"*; pesan *"Perubahan disimpan."* tetap muncul seolah operasi berhasil.
- **Frekuensi :** 5 dari 5 percobaan (100% konsisten).

#### Bukti Sebelum Perbaikan
1. **DevTools Network Tab :**
   - Permintaan HTTP `POST` ke `/katalog/1/edit` dengan header `Next-Action`.
   - Payload Form Data yang dikirim oleh browser:
     ```json
     {
       "judul": "Panel Surya Polikristal 100Wp",
       "kategori": "energi",
       "deskripsi": "Modul surya efisiensi tinggi untuk laboratorium energi terbarukan.",
       "tersedia": "false"
     }
     ```
   - Nilai payload yang dikirim dari klien sudah tepat berupa string `"false"`. Hal ini membuktikan bahwa galat bukan berada pada lapisan antarmuka klien atau formulir HTML.
2. **VS Code Debug Console (Breakpoint pada baris `await prisma.item.update(...)`) :**
   ```text
   > Object.fromEntries(formData)
   { judul: 'Panel Surya Polikristal 100Wp', kategori: 'energi', deskripsi: '...', tersedia: 'false' }
   > hasil.data.tersedia
   true
   > Boolean("false")
   true
   > Boolean("")
   false
   ```

#### Akar Penyebab dan Perbaikan
- **Akar Penyebab :** AI menggunakan `tersedia: z.coerce.boolean()` pada `skemaItem`. Di JavaScript, `z.coerce.boolean()` menjalankan fungsi bawaan `Boolean(input)`. Berdasarkan spesifikasi ECMAScript, sembarang string yang memiliki panjang $> 0$ (termasuk string `"false"`) selalu dievaluasi menjadi nilai `true`. Akibatnya, masukan `"false"` dipaksa menjadi `true`.
- **Perbaikan Kode (`lib/skema.ts`) :**
  Menggunakan `z.stringbool()` bawaan Zod 4 yang secara spesifik memetakan string `"true"` menjadi `true`, `"false"` menjadi `false`, serta menolak masukan invalid lainnya.

```typescript
// lib/skema.ts
import { z } from "zod";

export const skemaItem = z.object({
  judul: z.string().trim().min(3, "Judul minimal 3 karakter."),
  kategori: z.enum(["energi", "lingkungan", "kampus"]),
  deskripsi: z.string().trim().max(500),
  // "true" -> true, "false" -> false; nilai lain menghasilkan galat validasi
  tersedia: z.stringbool(),
});

export type MasukanItem = z.infer<typeof skemaItem>;
```

#### Bukti Sesudah Perbaikan
- Langkah reproduksi diulang 5 kali dengan mengubah status antara "Tersedia" dan "Tidak tersedia".
- Saat breakpoint pada Server Action dievaluasi, `hasil.data.tersedia` kini bernilai tepat `false`.
- Halaman detail `http://localhost:3000/katalog/1` menampilkan teks/badge *"Sementara tidak tersedia"* secara konsisten pada 5 dari 5 percobaan (100% lulus).

---

### 3.2. Galat 2: `redirect()` Tertelan dalam Blok `try/catch` (Issue #12)

#### Langkah Reproduksi (Salin dari Issue #12)
- **Lingkungan :** Node.js 24 LTS, Next.js 16.4.2, Google Chrome, branch `praktikum/modul-07`.
- **Data Awal :** Item ID 2 tanpa relasi ulasan pada tabel `Ulasan`.
- **Langkah-langkah :**
  1. Buka halaman detail item tanpa ulasan di `http://localhost:3000/katalog/2`.
  2. Buka panel terminal debug dan klik tombol **Hapus**.
- **Hasil yang Diharapkan :** Item terhapus dari basis data dan browser otomatis ter-redirect kembali ke halaman katalog utama (`/katalog`).
- **Hasil Aktual :** Peramban tetap berada di halaman `/katalog/2`, tidak terjadi navigasi, dan terminal server mencetak teks log `"Gagal menghapus"`. Namun saat dicek di halaman `/katalog`, item sebenarnya sudah terhapus dari basis data.
- **Frekuensi :** Selalu terjadi pada setiap pemanggilan fungsi `hapusItem` untuk item tanpa relasi ulasan (5 dari 5 percobaan).

#### Bukti Sebelum Perbaikan
1. **VS Code Debug Console (Breakpoint pada blok `catch (e)` baris `console.log("Gagal menghapus")`) :**
   ```text
   > e.message
   'NEXT_REDIRECT'
   > e.digest
   'NEXT_REDIRECT;replace;/katalog;307;;'
   ```
2. **Panel Call Stack VS Code :**
   ```text
   hapusItem (app/katalog/actions.ts:29)
   ```
   Hal ini membuktikan bahwa eksekusi masuk ke blok `catch` bukan karena kegagalan query database, melainkan karena `redirect()` melempar sinyal eksepsi kontrol alur internal Next.js.

#### Akar Penyebab dan Perbaikan
- **Akar Penyebab :** Pada Next.js App Router, fungsi `redirect()` dan `notFound()` bekerja secara internal dengan melempar (*throwing*) exception bertipe `NEXT_REDIRECT`. Karena pemanggilan `redirect("/katalog")` diletakkan di dalam blok `try`, exception tersebut ditangkap oleh blok `catch (e)`, sehingga proses penanganan navigasi Next.js terhenti dan dianggap sebagai kegagalan sistem.
- **Perbaikan Kode (`app/katalog/actions.ts`) :**
  Memindahkan pemanggilan fungsi `revalidatePath` dan `redirect` ke luar dari penanganan eksepsi internal atau menempatkannya di akhir alur Server Action setelah operasi basis data selesai.

---

### 3.3. Galat 3: Galat Foreign Key Constraint (P2003) Ditelan Tanpa Informasi (Issue #13)

#### Langkah Reproduksi (Salin dari Issue #13)
- **Lingkungan :** Node.js 24 LTS, Next.js 16.4.2, PostgreSQL 18, Prisma 7.x.
- **Data Awal :** Item ID 1 memiliki relasi ulasan di tabel `Ulasan` (foreign key `itemId`).
- **Langkah-langkah :**
  1. Akses halaman detail `http://localhost:3000/katalog/1` yang memuat daftar ulasan.
  2. Klik tombol **Hapus**.
- **Hasil yang Diharapkan :** Sistem memproses penghapusan secara aman sesuai aturan bisnis atau memberikan pemberitahuan yang jelas jika penghapusan ditolak.
- **Hasil Aktual :** Item gagal terhapus, halaman tidak berpindah, dan terminal hanya mencetak string ambigu `"Gagal menghapus"` tanpa detail penyebab galat. Pengguna tidak mendapatkan indikasi apapun mengenai penyebab kegagalan.
- **Frekuensi :** 5 dari 5 percobaan pada item yang memiliki ulasan.

#### Bukti Sebelum Perbaikan
Setelah `console.log("Gagal menghapus")` diganti sementara menjadi `console.error(e)`, terminal menampilkan potongan stack trace Prisma yang sebenarnya:
```text
PrismaClientKnownRequestError: 
Invalid `prisma.item.delete()` invocation in
D:\praktikumweb\tugas3\app\katalog\actions.ts:25:21

Foreign key constraint failed on the field: `Ulasan_itemId_fkey (index)`
  code: 'P2003',
  clientVersion: '7.x.x',
  meta: {
    modelName: 'Item',
    field_name: 'Ulasan_itemId_fkey'
  }
    at async hapusItem (D:\praktikumweb\tugas3\app\katalog\actions.ts:25:21)
```
Blok `catch` menelan objek galat ini (Mishandling of Exceptional Conditions - OWASP Top 10:2025 A10), mengaburkan perbedaan antara galat redirect dengan galat constraint basis data.

#### Akar Penyebab dan Perbaikan
- **Akar Penyebab :** Relasi one-to-many antara `Item` dan `Ulasan` pada basis data mencegah baris induk dihapus apabila masih terdapat baris anak yang mereferensikannya melalui foreign key `itemId`.
- **Perbaikan Kode (`app/katalog/actions.ts` & `app/katalog/[id]/error.tsx`) :**
  1. Menerapkan transaksi atomik `prisma.$transaction` agar seluruh data ulasan anak dihapus bersamaan dengan item induknya. Jika salah satu operasi gagal, seluruh transaksi dibatalkan (*rollback*).
  2. Memindahkan `redirect` ke luar blok eksepsi.
  3. Membiarkan galat tak terduga (seperti `P2025` record not found) dilempar ke Next.js Error Boundary (`app/katalog/[id]/error.tsx`).

```typescript
// app/katalog/actions.ts (Perbaikan hapusItem)
export async function hapusItem(id: number) {
  // Keputusan teknis: Ulasan anak ikut terhapus bersama induknya dalam satu transaksi
  await prisma.$transaction([
    prisma.ulasan.deleteMany({ where: { itemId: id } }),
    prisma.item.delete({ where: { id } }),
  ]);

  revalidatePath("/katalog");
  redirect("/katalog"); // Dijalankan di luar try/catch karena redirect melempar exception
}
```

Membuat berkas Error Boundary khusus (`app/katalog/[id]/error.tsx`):
```tsx
"use client";

import { useEffect } from "react";

export default function GalatItem({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Tertangkap oleh Error Boundary:", error);
  }, [error]);

  return (
    <div role="alert" className="mx-auto max-w-xl p-6 my-8 rounded-lg border border-red-200 bg-red-50 text-red-900">
      <h2 className="text-xl font-bold">Item gagal diproses</h2>
      <p className="mt-2 text-sm text-red-700">
        Terjadi kendala saat memproses permintaan Anda. Kode rujukan:{" "}
        <span className="font-mono font-semibold">{error.digest ?? "tidak ada"}</span>
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-4 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition"
      >
        Coba lagi
      </button>
    </div>
  );
}
```

#### Bukti Sesudah Perbaikan
1. Menghapus item berulasan: Seluruh ulasan dan item terhapus bersih dalam transaksi atomik, dan peramban berhasil redirect ke `/katalog`.
2. Pengujian kondisi balapan (*race condition* / `P2025`): Membuka item yang sama di dua tab terpisah, menghapus item di tab 1, lalu menekan tombol Hapus di tab 2. Tab 2 menampilkan UI ramah dari `error.tsx` dengan kode rujukan digest, dan stack trace `P2025` tercatat lengkap di terminal server.

---

### 3.4. Galat 4: Penghitung Karakter Ulasan Macet (Issue #14)

#### Langkah Reproduksi (Salin dari Issue #14)
- **Lingkungan :** Node.js 24 LTS, Next.js 16.4.2, Google Chrome, React Developer Tools.
- **Data Awal :** Form ulasan di halaman detail item `http://localhost:3000/katalog/1`.
- **Langkah-langkah :**
  1. Buka halaman detail item.
  2. Buka form ulasan dan ketikkan kata `"Praktikum Web Seru"` pada textarea ulasan.
- **Hasil yang Diharapkan :** Teks sisa karakter berkurang secara reaktif sesuai jumlah karakter yang diketik (misal `280 - 18 = 262 karakter tersisa`).
- **Hasil Aktual :** Teks penghitung tetap menampilkan `"280 karakter tersisa"` tanpa mengalami perubahan sama sekali.
- **Frekuensi :** 5 dari 5 percobaan (100%).

#### Bukti Sebelum Perbaikan
1. **React Developer Tools (Tab Components) :**
   - Komponen `FormUlasan` dipilih saat pengguna mengetik:
     - `State [0] (isi)`: `"Praktikum Web Seru"` (berubah mengikuti input).
     - `State [1] (sisa)`: `280` (tetap bernilai 280, tidak sinkron).
2. **Sources Panel Breakpoint :**
   - Breakpoint dipasang di dalam fungsi callback `useEffect(() => { setSisa(280 - isi.length); }, [])`.
   - Breakpoint hanya terpicu saat komponen pertama kali dipasang (*mount*). Saat pengguna mengetik di textarea, breakpoint tidak pernah tersentuh karena dependency array kosong `[]`.

#### Akar Penyebab dan Perbaikan
- **Akar Penyebab :** Antipattern pengelolaan state React. Menggunakan state sekunder (`sisa`) untuk data yang sebenarnya dapat dihitung secara langsung dari state primer (`isi`), serta memasukkan logika sinkronisasi ke dalam `useEffect` dengan dependensi kosong `[]`.
- **Perbaikan Kode (`components/FormUlasan.tsx`) :**
  Menghapus `state sisa` dan `useEffect`. Nilai sisa karakter dihitung secara langsung (*derived state*) pada setiap siklus render:

```tsx
// components/FormUlasan.tsx
"use client";

import { useActionState, useState } from "react";
import { tambahUlasan, type StatusForm } from "@/app/katalog/actions";

export default function FormUlasan({ itemId }: { itemId: number }) {
  const [state, formAction, pending] = useActionState<StatusForm, FormData>(
    tambahUlasan.bind(null, itemId),
    {}
  );
  const [isi, setIsi] = useState("");

  // Nilai turunan (derived state): dihitung langsung pada fase render
  const sisa = 280 - isi.length;

  return (
    <form action={formAction} className="mt-6 space-y-2">
      <label htmlFor="isi" className="block font-medium">Ulasan</label>
      <textarea
        id="isi"
        name="isi"
        value={isi}
        maxLength={280}
        onChange={(e) => setIsi(e.target.value)}
        className="block w-full rounded border p-2"
      />
      <p className="text-sm text-gray-600" aria-live="polite">
        {sisa} karakter tersisa
      </p>

      <label htmlFor="nilai" className="block font-medium">Nilai (1-5)</label>
      <input
        id="nilai"
        name="nilai"
        type="number"
        min={1}
        max={5}
        required
        className="block w-24 rounded border px-3 py-2"
      />

      <button
        type="submit"
        disabled={pending}
        className="rounded bg-blue-700 px-4 py-2 text-white disabled:opacity-50"
      >
        Kirim
      </button>
      {state.pesan && <p role="status">{state.pesan}</p>}
    </form>
  );
}
```

#### Bukti Sesudah Perbaikan
- Mengetik string `"halo"` (4 karakter) langsung mengubah teks menjadi `"276 karakter tersisa"`.
- Setiap penambahan atau penghapusan karakter langsung direfleksikan dalam satu siklus render tanpa efek samping, tanpa re-render berantai, dan peringatan linter `react-hooks/exhaustive-deps` hilang total.

---

## 4. Keputusan Teknis

### 4.1. `z.stringbool()` Dibanding Alternatif Lain
1. **Mengapa bukan `z.coerce.boolean()`?**  
   Fungsi `z.coerce.boolean()` mengonversi input melalui fungsi JavaScript bawaan `Boolean(val)`. Pada protokol HTTP formulir standar, nilai input dikirim sebagai string (`"true"` atau `"false"`). Di JavaScript, `Boolean("false")` bernilai `true` karena string tersebut memiliki panjang lebih dari nol. Hal ini menyebabkan status ketersediaan item tidak akan pernah bisa diubah menjadi tidak aktif.
2. **Mengapa bukan custom preprocessing / transform?**  
   Pendekatan seperti `z.preprocess((val) => val === "true", z.boolean())` atau `z.enum(["true", "false"]).transform(...)` membutuhkan kode tambahan (*boilerplate*) dan berpotensi menghasilkan representasi tipe skema yang rumit.
3. **Keunggulan `z.stringbool()` (Zod 4) :**  
   `z.stringbool()` merupakan metode standar deklaratif yang secara spesifik dirancang untuk menangani serialisasi string boolean HTML/Form Data. Metode ini memetakan `"true"` secara tepat ke tipe `true`, `"false"` ke `false`, dan menolak string sembarang lainnya dengan pesan validasi yang ketat dan tipe TypeScript akhir yang presisi (`boolean`).

### 4.2. Aturan Hapus Item Berulasan: Transaksi Atomik vs Cascade vs Menolak Penghapusan
1. **Pilihan yang Diterapkan: Transaksi Atomik (`prisma.$transaction`)**  
   Kami memilih menghapus entitas anak (`Ulasan`) terlebih dahulu, kemudian menghapus entitas induk (`Item`) di dalam satu blok transaksi `prisma.$transaction([ ... ])`.
2. **Alasan Teknis & Perbandingan Alternatif :**
   - **Dibanding `onDelete: Cascade` pada Schema Database :** Opsi cascade pada skema Prisma mengharuskan migrasi database baru (`prisma migrate dev`). Pada tahap pengujian kode ini, aturan transaksi di lapisan Server Action memberikan kontrol penuh pada level aplikasi tanpa mengubah integritas skema yang sudah ada. Transaksi menjamin sifat atomisitas (ACID): jika penghapusan salah satu record gagal, seluruh rangkaian transaksi dibatalkan sehingga tidak terjadi status data yatim (*orphaned records*).
   - **Dibanding Menolak Penghapusan (Restrict) :** Menolak penghapusan ketika item masih memiliki ulasan akan menyulitkan alur administrasi katalog ketika sebuah produk memang ingin ditarik permanen beserta riwayat ulasannya. Transaksi atomik memberikan pengalaman pengguna yang tuntas dan bersih.

### 4.3. Nilai Turunan saat Render Dibanding `useEffect`
1. **Panduan Resmi React (*"You Might Not Need an Effect"*) :**  
   Prinsip fundamental React menyatakan bahwa jika sebuah nilai dapat dikalkulasi secara deterministik dari props atau state yang ada, nilai tersebut **tidak boleh** disimpan ke dalam state tersendiri dan tidak boleh disinkronkan melalui `useEffect`.
2. **Dampak Negatif `useEffect` :**  
   - Menyebabkan *cascading re-render*: React harus merender komponen terlebih dahulu dengan state lama, mengeksekusi efek di microtask/DOM commit, memanggil `setState`, lalu memicu render ulang kedua. Hal ini menyebabkan penurunan performa dan potensi kedipan (*flicker*) visual.
   - Risiko kesalahan array dependensi (*stale closures* atau *infinite loop*).
3. **Kelebihan Nilai Turunan Langsung (`const sisa = 280 - isi.length`) :**  
   Kalkulasi string length adalah operasi primitif $O(1)$ yang sangat ringan. Nilai dihitung instan pada saat render pass yang sama, menghasilkan kode yang deklaratif, bersih, reaktif, dan selalu tersinkronisasi sempurna tanpa overhead alokasi memori hook.

### 4.4. Kapan Galat Ditangani di Server Action vs Diteruskan ke `error.tsx`
1. **Galat yang Ditangani di Server Action (*Expected Domain Errors*) :**  
   - Galat validasi masukan pengguna (misal judul kurang dari 3 karakter, format nilai ulasan di luar batas 1–5).
   - Penanganan: Ditangkap secara terkontrol dan dikembalikan sebagai objek respons form state `{ galat: { ... }, pesan: "..." }`. Pengguna tetap berada pada formulir dengan pesan kesalahan spesifik per-kolom tanpa merusak layout antarmuka.
2. **Galat yang Diteruskan ke `error.tsx` (*Unexpected Fatal Exceptions*) :**  
   - Putusnya koneksi basis data PostgreSQL, kegagalan infrastruktur server, atau galat `P2025` akibat benturan penghapusan data secara bersamaan (*concurrent delete*).
   - Penanganan: Galat dilempar keluar (*thrown*) agar ditangkap oleh batas aman Next.js Error Boundary (`error.tsx`). Di mode produksi, detail sensitif (kredensial/query SQL) disembunyikan dan diganti dengan hash `error.digest`, sementara pengguna diberikan tampilan ramah dan opsi pemulihan mandiri via tombol `retry()`.

---

## 5. Telaah Kode (Pull Request Review)

### 5.1. Tautan Pull Request dan Komentar yang Diberikan kepada Pasangan
- **Tautan PR Pasangan :** `https://github.com/pasangan-prakweb/105224099-prakweb-modul2/pull/2`
- **Keputusan Telaah :** *Request Changes* (kemudian diubah menjadi *Approve* setelah saran diterapkan).

**Tiga Komentar Telaah yang Diberikan :**
1. **Komentar 1 (Validasi Skema Masukan Nilai) :**
   - **Format :** `L18 | Validasi | z.coerce.number() mengubah string kosong menjadi 0, sehingga nilai rating 0 lolos | Tambahkan .int().min(1).max(5)`
   - **Saran Perubahan :**
     ```suggestion
     nilai: z.coerce.number().int().min(1, "Nilai minimal 1").max(5, "Nilai maksimal 5"),
     ```
2. **Komentar 2 (Exception Handling Server Action) :**
   - **Format :** `L32 | Keamanan & Penanganan Galat | Blok catch menelan error Prisma P2003 tanpa mencatat log dan tanpa mengembalikan umpan balik ke pengguna | Teruskan galat ke error boundary atau terapkan transaksi atomik $transaction`
3. **Komentar 3 (Peningkatan Gaya & Aksesibilitas) :**
   - **Format :** `Nit: L12 | Aksesibilitas | Elemen teks sisa karakter belum memiliki atribut penanda aksesibilitas | Tambahkan atribut aria-live="polite" agar terbaca oleh screen reader`

### 5.2. Komentar Telaah yang Diterima dan Tindak Lanjut
- **Komentar Masuk 1 :**  
  *"Saran: Tambahkan validasi batas panjang karakter ulasan maksimum 280 di skema Zod Server Action `tambahUlasan` agar tidak hanya mengandalkan atribut HTML `maxLength`."*  
  - **Tanggapan/Keputusan :** **Diterapkan**.  
  - **Alasan Teknis :** Validasi di sisi klien (`maxLength`) dapat dengan mudah dilewati melalui inspeksi DOM atau request cURL langsung. Validasi lapisan server di Zod adalah pertahanan utama (*defense in depth*).
- **Komentar Masuk 2 :**  
  *"Nit: Gunakan useMemo untuk membungkus kalkulasi sisa karakter `280 - isi.length`."*  
  - **Tanggapan/Keputusan :** **Ditolak**.  
  - **Alasan Teknis :** Operasi aritmatika pengurangan dan pembacaan panjang string berukuran maksimal 280 karakter adalah operasi $O(1)$ dengan biaya komputasi nanodetik. Menambahkan `useMemo` justru menimbulkan overhead tambahan berupa alokasi closure memori dan perbandingan array dependensi pada setiap render tanpa memberikan peningkatan performa nyata.

---

## 6. Kendala dan Penyelesaian

| No | Kendala yang Dihadapi | Akar Masalah | Solusi / Tindakan Penyelesaian |
|:--:|:----------------------|:-------------|:-------------------------------|
| 1 | Breakpoint di Server Component berwarna abu-abu (*Unbound Breakpoint*). | Modul server belum dikompilasi oleh engine Next.js development server saat sesi debug pertama kali terhubung. | Jalankan konfigurasi `"Next.js: debug server-side"`, muat halaman rute `/katalog` satu kali di peramban agar modul selesai dikompilasi, maka breakpoint otomatis aktif (merah solid). |
| 2 | Terminal debug memunculkan pesan galat `Starting inspector on 127.0.0.1:9229 failed: address already in use`. | Terdapat sisa proses Node.js lama yang masih menduduki port inspektor 9229 di latar belakang. | Menghentikan seluruh proses development server dan sesi debug dengan pintasan `Shift+F5`, mematikan task zombie via PowerShell, lalu memulai kembali sesi debug F5. |
| 3 | Peramban tidak kunjung berpindah halaman saat memanggil `hapusItem`. | Fungsi `redirect()` Next.js melempar galat internal `NEXT_REDIRECT` yang tertangkap oleh blok `try/catch` pembungkus. | Memindahkan fungsi `redirect("/katalog")` ke baris paling akhir di luar blok `try/catch`. |
| 4 | Log query Prisma tidak muncul di terminal setelah berkas `lib/prisma.ts` dimodifikasi. | Instance Prisma Client lama masih di-cache di dalam variabel objek `globalThis` selama proses Node.js tetap hidup. | Mematikan server development (`Ctrl+C`) dan menjalankannya ulang agar modul `prisma.ts` baru diinisialisasi kembali. |

---

## 7. Catatan Pemanfaatan AI

### Alat Bantu yang Digunakan
- **Asisten AI :** Antigravity Coding Assistant (Gemini 3.8 Flash).
- **Tujuan Penggunaan :** Membantu analisis telaah kode kritis, memetakan alur debugging multi-lapisan Next.js App Router, serta merumuskan dokumen teknis pengujian terstruktur.

### Perintah / Prompt Utama yang Dijalankan
1. *"Analisis mengapa pengubahan status checkbox menjadi select dengan skema z.coerce.boolean() menyebabkan nilai false selalu tersimpan sebagai true."*
2. *"Telusuri penyebab navigasi redirect() pada Next.js Server Action terhenti saat diletakkan di dalam blok try-catch dan kaitkan dengan kode galat Prisma P2003."*
3. *"Tinjau penanganan state penghitung karakter ulasan berdasarkan panduan React 'You Might Not Need an Effect' dan susun perbaikan deklaratifnya."*

### Ringkasan Telaah Kode AI dan Verifikasi
- **Bagian yang Dihasilkan / Dianalisis AI :**
  1. Skema Zod untuk form item dan formulir ulasan.
  2. Implementasi Server Action `ubahItem` dan `hapusItem` di `app/katalog/actions.ts`.
  3. Komponen `FormUlasan.tsx` dengan penghitung karakter reaktif.
- **Galat yang Berhasil Ditemukan pada Kode AI :**
  - Galat koersi tipe boolean (`Boolean("false") === true`).
  - Penelanan eksepsi navigasi `NEXT_REDIRECT`.
  - Pelanggaran foreign key constraint `P2003` yang ditelan blok catch ambigu.
  - State ganda dan efek redundan pada `FormUlasan`.
- **Perubahan yang Dilakukan & Cara Verifikasi :**
  - Kode diperbaiki dengan mengganti tipe menjadi `z.stringbool()`, menerapkan transaksi Prisma `$transaction`, memindahkan `redirect()` ke luar `try`, serta mengeliminasi `useEffect` pada `FormUlasan`.
  - Verifikasi dilakukan secara empiris melalui 5 langkah eksperimen:
    1. Pengujian interaksi browser (5 kali percobaan untuk setiap skenario).
    2. Inspeksi request payload pada panel Network Chrome DevTools.
    3. Evaluasi ekspresi variabel pada VS Code Debug Console dan Variables panel.
    4. Inspeksi state komponen pada React Developer Tools tab Components.
    5. Pemeriksaan statis kode menggunakan `npx tsc --noEmit` dan `npm run lint` yang lulus tanpa error.
