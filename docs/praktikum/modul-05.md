# Dokumen Teknis Modul 5 — Formulir, Validasi, Session, dan Cookie

**Nama/NIM :** DWI SETIAWAN / 105224015  
**Repositori :** [105224015-prakweb-dwi-modul2](https://github.com/dwis68811-prog/105224015-prakweb-dwi-modul2) — folder `web-langit` (dan salinan dokumen di `docs/praktikum/modul-05.md`)  
**Stack Produk :** Next.js `16.3.8`, React `19.2.8`, Zod `^4.6.7`, `server-only` `^0.0.1`

---

## 1. Skema Validasi

Seluruh aturan validasi bentuk (*syntactic validation*) dan tipe turunan didefinisikan terpusat pada [`lib/skema.ts`](../../lib/skema.ts) menggunakan API **Zod 4** (`z.email(...)`, `{ error: "..." }`, `z.stringbool().default(false)`, serta `z.flattenError(error).fieldErrors`).

### 1.1. Tabel Kolom Formulir Tambah Bintang (`skemaBintang`)

| Nama Kolom | Tipe Data (`FormData` → Zod) | Aturan Validasi Zod 4 | Pesan Galat |
| :--- | :--- | :--- | :--- |
| `nama` | `string` → `string` | `.trim().min(3).max(80)` | `"Nama bintang minimal 3 karakter"`, `"Nama bintang maksimal 80 karakter"` |
| `namaIlmiah` | `string` → `string` | `.trim().min(3).max(80)` | `"Nama ilmiah minimal 3 karakter"`, `"Nama ilmiah maksimal 80 karakter"` |
| `rasi` | `string` → union `RASI_PILIHAN` | `z.enum(["Orion", "Canis Major", "Carina", "Scorpius", "Lyra", "Ursa Minor", "Taurus", "Lainnya"], { error: "Pilih salah satu rasi bintang" })` | `"Pilih salah satu rasi bintang"` |
| `bulanTerbaik` | `string` → `string` | `.trim().min(3).max(60)` | `"Bulan pengamatan minimal 3 karakter"`, `"Bulan pengamatan maksimal 60 karakter"` |
| `ringkasan` | `string` → `string` | `.trim().min(10).max(300)` | `"Ringkasan minimal 10 karakter"`, `"Ringkasan maksimal 300 karakter"` |
| `tersedia` | `"on"` / tidak dikirim → `boolean` | `z.stringbool().default(false)` | *(Otomatis `false` bila kotak centang tidak dicentang)* |

Tipe TypeScript diturunkan langsung dengan `export type MasukanBintang = z.infer<typeof skemaBintang>;` agar selalu sinkron dengan skema tanpa duplikasi definisi tipe.

### 1.2. Tabel Kolom Formulir Masuk (`skemaMasuk`)

| Nama Kolom | Tipe Data (`FormData` → Zod) | Aturan Validasi Zod 4 | Pesan Galat |
| :--- | :--- | :--- | :--- |
| `email` | `string` → `string` | `z.email("Format email tidak valid")` | `"Format email tidak valid"` |
| `kataSandi` | `string` → `string` | `z.string().min(8, "Kata sandi minimal 8 karakter")` | `"Kata sandi minimal 8 karakter"` |

### 1.3. Aturan Semantik di Server Action dan Alasannya

- **Aturan Semantik:** `namaBintangSudahAda(hasil.data.nama)` pada [`lib/data.ts`](../../lib/data.ts) memeriksa apakah nama bintang yang dimasukkan (setelah `.trim().toLowerCase()`) sudah ada di array `dataBintang`. Bila sudah ada, `simpanBintang` di [`app/bintang/actions.ts`](../../app/bintang/actions.ts) mengembalikan `{ galat: { nama: ["Nama bintang sudah dipakai entri lain"] }, nilai }`.
- **Alasan Pemisahan dari Skema Zod:** Skema Zod hanya melakukan validasi bentuk (*syntactic validation*) terhadap struktur masukan tunggal dan bersifat *stateless*. Pemeriksaan keunikan nama bintang membutuhkan akses ke data yang tersimpan di server (`dataBintang`), sehingga termasuk validasi semantik yang harus dijalankan di dalam Server Action setelah `skemaBintang.safeParse(mentah)` berhasil.

---

## 2. Alur Server Action

### 2.1. Urutan Pemeriksaan di `simpanBintang` (`app/bintang/actions.ts`)

1. **Pemeriksaan Sesi:** Memanggil `await bacaSesi()`. Jika `null` (pengguna belum masuk, cookie tidak valid, atau sesi sudah dicabut), fungsi langsung berhenti dan mengembalikan `{ pesan: "Silakan masuk terlebih dahulu." }`.
2. **Validasi Bentuk Data:** Mengubah `FormData` dengan `Object.fromEntries(formData)`, menyimpan nilai isian ke `nilai` (agar isian tidak hilang saat React 19 melakukan reset formulir), lalu menjalankan `skemaBintang.safeParse(mentah)`. Jika gagal, mengembalikan `{ galat: z.flattenError(hasil.error).fieldErrors, pesan: "Periksa kembali isian formulir.", nilai }`.
3. **Validasi Semantik:** Memanggil `namaBintangSudahAda(hasil.data.nama)`. Jika bernilai `true`, mengembalikan galat spesifik pada kolom `nama` beserta `nilai`.
4. **Mutasi Data:** Di dalam blok `try / catch`, memanggil `id = tambahBintang(hasil.data).id;`. Jika terjadi galat tak terduga, detail dicatat dengan `console.error("simpanBintang gagal:", e)` dan pengguna hanya menerima pesan umum `"Data bintang gagal disimpan. Coba lagi."` tanpa membocorkan *stack trace*.
5. **Revalidasi dan Pengalihan (`revalidatePath` dan `redirect`):** Dipanggil **di luar** blok `try / catch` (`revalidatePath("/")`, `revalidatePath(\`/bintang/${id}\`)`, lalu `redirect(\`/bintang/${id}\`)`). Hal ini krusial karena `redirect()` bekerja dengan melempar eksepsi internal `NEXT_REDIRECT`; jika diletakkan di dalam `try`, blok `catch` akan menangkapnya sehingga pengalihan halaman gagal terjadi.

### 2.2. Pembagian Berkas

| Berkas | Jenis | Peran dalam Alur |
| :--- | :--- | :--- |
| [`lib/skema.ts`](../../lib/skema.ts) | Modul bersama | Skema Zod 4 (`skemaBintang`, `skemaMasuk`) dan tipe turunan (`MasukanBintang`, `MasukanMasuk`). |
| [`lib/status-form.ts`](../../lib/status-form.ts) | Tipe bersama | Mendefinisikan tipe `StatusForm` (`galat`, `pesan`, `nilai`) untuk `useActionState`. |
| [`lib/sesi.ts`](../../lib/sesi.ts) | Khusus server (`import "server-only"`) | Mengelola penyimpanan sesi di `globalThis` `Map` dan cookie `sesi` via `cookies()`. |
| [`lib/data.ts`](../../lib/data.ts) | Modul data server/bersama | Menyimpan `dataBintang` di `globalThis`, `namaBintangSudahAda`, dan `tambahBintang`. |
| [`app/bintang/actions.ts`](../../app/bintang/actions.ts) | Berkas `"use server"` | Berisi Server Action `simpanBintang` dengan urutan 5 langkah keamanan dan validasi. |
| [`app/masuk/actions.ts`](../../app/masuk/actions.ts) | Berkas `"use server"` | Berisi Server Action `masuk` (verifikasi akun demo `.env.local` + `buatSesi`) dan `keluar` (`hapusSesi`). |
| [`components/FormBintang.tsx`](../../components/FormBintang.tsx) | Client Component (`"use client"`) | Menggunakan `useActionState(simpanBintang, awal)`, atribut `aria-invalid`, `aria-describedby`, `role="status"`, serta `key` dan `defaultValue` pada `<select>` dan input. |
| [`components/FormMasuk.tsx`](../../components/FormMasuk.tsx) | Client Component (`"use client"`) | Menggunakan `useActionState(masuk, awal)` dengan galat per kolom yang aksesibel. |
| [`app/bintang/tambah/page.tsx`](../../app/bintang/tambah/page.tsx) | Server Component | Memverifikasi `await bacaSesi()`, menampilkan email pengelola dan tombol `Keluar`, lalu merender `<FormBintang />`. |
| [`app/masuk/page.tsx`](../../app/masuk/page.tsx) | Server Component | Merender halaman masuk `<FormMasuk />`. |
| [`proxy.ts`](../../proxy.ts) | Proxy / Middleware Next.js 16 | Pemeriksaan optimistik cookie `sesi` pada rute `/bintang/tambah`. |

---

## 3. Bukti Uji Validasi

Pengujian dilakukan langsung terhadap server pengembangan Next.js (`http://localhost:3005`) menggunakan permintaan POST MPA dengan pengenal aksi server nyata (`$ACTION_REF_1` / `$ACTION_1:0`) termasuk simulasi melewati validasi HTML klien (`novalidate` / penghapusan atribut validasi klien).

### 3.1. Tabel Kasus Uji Penolakan & Penerimaan (10 Kasus Uji)

| No | Skenario & Masukan | Validasi Klien | Hasil yang Diharapkan | Hasil Nyata (Teramati dari Server) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `GET /bintang/tambah` tanpa cookie `sesi` | — | `proxy.ts` mengalihkan ke `/masuk` | HTTP `307`, header `Location: /masuk` |
| 2 | Login dengan `email="bukan-email"`, `kataSandi="123"` | Dilewati (`novalidate`) | Galat per kolom untuk `email` dan `kataSandi` | HTTP `200`; `galat-email`: `"Format email tidak valid"`, `galat-sandi`: `"Kata sandi minimal 8 karakter"` |
| 3 | Login dengan `email="pengelola@weblangit.ac.id"`, `kataSandi="salah-banget-123"` | Lolos klien | Pesan status umum tanpa membocorkan mana yang salah | HTTP `200`; `role="status"`: `"Email atau kata sandi salah."` |
| 4 | Tambah bintang: `nama="ab"`, `namaIlmiah="x"`, `rasi=""`, `bulanTerbaik="ab"`, `ringkasan="pendek"` | **Dilewati (`novalidate`)** | Seluruh 5 kolom menampilkan galat spesifik + pesan umum | HTTP `200`; tampil `"Nama bintang minimal 3 karakter"`, `"Nama ilmiah minimal 3 karakter"`, `"Pilih salah satu rasi bintang"`, `"Bulan pengamatan minimal 3 karakter"`, `"Ringkasan minimal 10 karakter"`, status `"Periksa kembali isian formulir."` |
| 5 | Tambah bintang melebihi batas: `nama` (85 huruf), `namaIlmiah` (85 huruf), `bulanTerbaik` (65 huruf), `ringkasan` (310 huruf), `rasi="Orion"` | **Dilewati (`novalidate`)** | Ditolak dengan pesan batas maksimal per kolom | HTTP `200`; tampil `"Nama bintang maksimal 80 karakter"`, `"Nama ilmiah maksimal 80 karakter"`, `"Bulan pengamatan maksimal 60 karakter"`, `"Ringkasan maksimal 300 karakter"`, status `"Periksa kembali isian formulir."` |
| 6 | Tambah bintang hanya spasi: `nama="   "`, `namaIlmiah="   "`, `bulanTerbaik="   "`, `ringkasan="         "`, `rasi="Orion"` | **Dilewati (`novalidate`)** | `.trim()` memangkas spasi sehingga gagal `.min(...)` | HTTP `200`; seluruh kolom teks ditolak dengan pesan minimal karakter masing-masing + status `"Periksa kembali isian formulir."` |
| 7 | Tambah bintang dengan nilai enum tidak dikenal: `rasi="RasiPalsu"` dan kolom lain valid | **Dilewati (manipulasi `<select>`)** | `z.enum(RASI_PILIHAN)` menolak nilai di luar daftar | HTTP `200`; `galat-rasi`: `"Pilih salah satu rasi bintang"`, status `"Periksa kembali isian formulir."` |
| 8 | Tambah bintang valid: `nama="Altair (Elang)"`, `namaIlmiah="Alpha Aquilae"`, `rasi="Lyra"`, `bulanTerbaik="Juli hingga Oktober"`, `ringkasan` valid, `tersedia="on"` | Aktif | Tersimpan di `dataBintang`, revalidasi `/`, redirect ke `/bintang/altair-elang` | HTTP `303`, `Location: /bintang/altair-elang`; `GET /bintang/altair-elang` berstatus `200` dan `"Altair (Elang)"` tampil di `/` |
| 9 | Tambah bintang duplikat beda huruf kapital: `nama="altair (elang)"` dengan kolom lain valid | Lolos klien | Ditolak validasi semantik pada kolom `nama` | HTTP `200`; `galat-nama`: `"Nama bintang sudah dipakai entri lain"` |
| 10 | Kirim formulir valid (`nama="Deneb"`) dengan cookie palsu `sesi=cookie-palsu-12345` | Lolos klien | `bacaSesi()` mengembalikan `null`; data tidak disimpan | Aksi menolak penyimpanan; `GET /bintang/deneb` mengembalikan `404` (tidak tersimpan) dan diarahkan ke `/masuk` (`307`) |

### 3.2. Status Tangkapan Layar Galat per Kolom

- **Catatan Jujur Bukti Visual:** Saat pengujian otomatis dijalankan, Google Chrome *remote debugging* tidak aktif di mesin pengembang (`DevToolsActivePort` tidak tersedia), sehingga tangkapan layar antarmuka peramban belum dilampirkan pada dokumen ini. Verifikasi HTML galat per kolom (`id="galat-nama"`, `id="galat-namaIlmiah"`, `id="galat-rasi"`, `id="galat-bulanTerbaik"`, `id="galat-ringkasan"`, dan `role="status"`) diamati secara nyata melalui respons HTML server pada kasus uji #4–#9 di atas.

---

## 4. Session dan Cookie

### 4.1. Atribut Cookie Sesi dan Alasan Pemilihannya (`lib/sesi.ts`)

| Atribut | Nilai pada Kode | Alasan Pemilihan |
| :--- | :--- | :--- |
| `httpOnly` | `true` | Mencegah cookie `sesi` dibaca oleh JavaScript melalui `document.cookie`, sehingga mengurangi risiko pencurian sesi bila terjadi celah XSS. |
| `secure` | `process.env.NODE_ENV === "production"` | Memastikan cookie hanya dikirim melalui HTTPS di produksi, namun tetap bekerja pada `http://localhost` saat mode pengembangan. |
| `sameSite` | `"lax"` | Mencegah cookie dikirim pada permintaan lintas situs (*cross-site POST*), menahan serangan CSRF sambil tetap mengizinkan navigasi tautan tingkat atas. |
| `path` | `"/"` | Membuat cookie berlaku untuk seluruh rute produk (`/`, `/bintang/tambah`, `/masuk`). |
| `maxAge` | `28800` (8 jam) | Membatasi masa berlaku cookie sesi sehingga risiko penyalahgunaan cookie yang dicuri tetap dibatasi waktu. |

### 4.2. Bukti Header `Set-Cookie` (Nilai Disamarkan)

Dari pengujian `POST /masuk` menggunakan kredensial demo (`pengelola@weblangit.ac.id`), server mengembalikan status `303` menuju `/bintang/tambah` disertai header `Set-Cookie` nyata berikut (nilai pengenal sesi disamarkan):

```http
Set-Cookie: sesi=<DISAMARKAN>; Path=/; Expires=Thu, 03 Dec 2026 22:25:31 GMT; Max-Age=28800; HttpOnly; SameSite=lax
```

- **Status Panel Application DevTools:** Belum dilampirkan sebagai gambar karena *remote debugging* Chrome tidak aktif saat pengujian. Berdasarkan pemeriksaan header `Set-Cookie` di atas, atribut `HttpOnly` aktif sehingga cookie `sesi` tidak dapat dibaca melalui `document.cookie`, `SameSite` bernilai `lax`, dan `Max-Age` bernilai `28800` detik (8 jam).

### 4.3. Hasil Uji Cookie Palsu, Logout, dan Cookie Lama Setelah Logout

1. **Uji Cookie Palsu (`sesi=cookie-palsu-12345`):**
   - `proxy.ts` meloloskan permintaan karena cookie bernama `sesi` ada (`request.cookies.has("sesi") === true`).
   - Saat `simpanBintang` dijalankan, `await bacaSesi()` mencari kunci `"cookie-palsu-12345"` di `Map` server dan mengembalikan `null`. Data `"Deneb"` **tidak tersimpan** (`GET /bintang/deneb` mengembalikan `404`), dan pengguna dialihkan ke `/masuk`.
2. **Uji Logout (`keluar` di `app/masuk/actions.ts`):**
   - Memanggil `await hapusSesi()` yang menghapus entri sesi dari `Map` penyimpanan server dan mengirim header penghapusan cookie:
     `Set-Cookie: sesi=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT`
   - Server merespons `303` menuju `/`.
3. **Uji Cookie Lama Setelah Logout:**
   - Cookie `sesi` lama (yang sebelumnya sah sebelum logout) dikirim ulang ke `GET /bintang/tambah` dan `POST /bintang/tambah`.
   - Karena ID sesi tersebut sudah dihapus dari `Map` di server oleh `hapusSesi()`, `bacaSesi()` mengembalikan `null`, rute `GET /bintang/tambah` mengembalikan `307` ke `/masuk`, dan aksi `simpanBintang` menolak menyimpan data.

---

## 5. Keputusan Teknis

### 5.1. Alasan Memilih Pola Session di Server Dibanding Token di Cookie (Stateless JWT)

1. **Pencabutan Sesi Seketika (*Immediate Revocation*):** Pada pola session di server (`Map` di memori yang menyimpan `email` dan `kedaluwarsa` dengan kunci `crypto.randomUUID()`), fungsi `hapusSesi()` saat logout langsung menghapus entri dari server. Cookie lama yang disalin dan dipakai ulang seketika tidak berlaku lagi. Sebaliknya, token bertanda tangan di cookie (*stateless*) tetap sah hingga waktu kedaluwarsanya habis kecuali server menyimpan daftar blokir (*revocation list*).
2. **Privasi Data Sesi:** Cookie hanya membawa UUID acak tanpa memuat alamat email atau metadata pengguna di sisi klien.

### 5.2. Batas Peran `proxy.ts` Dibanding Pemeriksaan di Server Action

1. **`proxy.ts` Bersifat Optimistik:** Sesuai dokumentasi Next.js 16, `proxy.ts` pada [`proxy.ts`](../../proxy.ts) hanya melakukan pemeriksaan ringan `request.cookies.has("sesi")` sebelum rute `/bintang/tambah` dirender agar pengunjung tanpa cookie langsung dialihkan ke `/masuk`. `proxy.ts` tidak memeriksa isi `Map` sesi di memori karena lingkungan proxy berjalan terpisah dan matcher dapat berubah.
2. **Pemeriksaan Otoritatif Tetap di Server Component & Server Action:** Baik [`app/bintang/tambah/page.tsx`](../../app/bintang/tambah/page.tsx) maupun [`app/bintang/actions.ts`](../../app/bintang/actions.ts) tetap memanggil `await bacaSesi()`. Hal ini terbukti penting pada uji cookie palsu dan cookie lama: walaupun `proxy.ts` meloloskan permintaan karena cookie `sesi` ada, `simpanBintang` dan `HalamanTambahBintang` tetap menolaknya di server.

---

## 6. Kendala dan Penyelesaian

| No | Kendala | Penyebab | Penyelesaian |
| :-: | :--- | :--- | :--- |
| 1 | Pada pengujian API Server Action via skrip `fetch` dengan header `Next-Action`, `Object.fromEntries(formData)` menerima objek kosong. | Format multipart `useActionState` menyematkan state sebelumnya sebagai argumen pertama (`$ACTION_1:0`, `$ACTION_1:1`), sedangkan pengujian awal hanya mengirim pengenal mentah tanpa struktur hidden input MPA yang tepat. | Menggunakan pengiriman formulir MPA standar (mengambil token `$ACTION_*` tersembunyi dari HTML `/masuk` dan `/bintang/tambah`), sehingga seluruh skenario validasi Zod 4, duplikasi semantik, cookie palsu, logout, dan *replay* cookie teruji langsung terhadap Server Action nyata. |
| 2 | `lib/data.ts` yang menyimpan larik di memori dapat kembali ke isi awal saat Fast Refresh di mode pengembangan. | Next.js memuat ulang modul ketika berkas berubah saat pengembangan. | Menyimpan referensi `dataBintang` (seperti halnya `sesiTiruan` di `lib/sesi.ts`) pada objek `globalThis` dan menambahkan `export const dynamic = "force-dynamic"` pada [`app/page.tsx`](../../app/page.tsx) agar bintang yang baru ditambahkan langsung tampil di beranda. |
| 3 | Tangkapan layar peramban belum dapat diambil secara otomatis. | Chrome *remote debugging* (`DevToolsActivePort`) belum aktif pada sesi uji otomatis. | Seluruh perilaku UI, galat per kolom, header `Set-Cookie`, dan pengalihan rute diverifikasi lewat keluaran HTML server, lalu status tangkapan layar dicatat apa adanya tanpa rekayasa bukti. |

---

## 7. Catatan Pemanfaatan AI

- **Alat yang Digunakan:** Antigravity Coding Assistant.
- **Perintah Utama:**
  1. Mengimplementasikan fitur Modul 5 (skema Zod 4, `StatusForm`, `lib/sesi.ts`, Server Actions `simpanBintang` & `masuk`/`keluar`, `FormBintang`, `FormMasuk`, dan `proxy.ts`) pada proyek `web-langit`.
  2. Menjalankan pengujian validasi, *novalidate bypass*, duplikasi semantik, dan keamanan cookie sesi terhadap server lokal, lalu menyusun Dokumen Teknis `docs/praktikum/modul-05.md` sesuai kerangka Bagian H Modul 5.
- **Bagian yang Dihasilkan/Dibantu AI:**
  - Pembuatan [`lib/skema.ts`](../../lib/skema.ts), [`lib/status-form.ts`](../../lib/status-form.ts), [`lib/sesi.ts`](../../lib/sesi.ts), [`app/bintang/actions.ts`](../../app/bintang/actions.ts), [`app/masuk/actions.ts`](../../app/masuk/actions.ts), [`components/FormBintang.tsx`](../../components/FormBintang.tsx), [`components/FormMasuk.tsx`](../../components/FormMasuk.tsx), [`app/bintang/tambah/page.tsx`](../../app/bintang/tambah/page.tsx), [`app/masuk/page.tsx`](../../app/masuk/page.tsx), [`proxy.ts`](../../proxy.ts), pembaruan [`lib/data.ts`](../../lib/data.ts) & [`app/page.tsx`](../../app/page.tsx), serta penyusunan dokumen teknis ini.
- **Cara Verifikasi:**
  1. Menjalankan `node ./node_modules/typescript/bin/tsc --noEmit` (lulus tanpa galat, exit code `0`).
  2. Menjalankan `npm run lint` (lulus dengan `0 errors` dan 1 *warning* bawaan pada `app/latihan-audit/page.tsx`).
  3. Menjalankan `npm run build` dengan Next.js `16.3.8` Turbopack (lulus, menampilkan `ƒ Proxy (Middleware)`, `/masuk`, `/bintang/tambah`, dan `/bintang/[id]`).
  4. Menjalankan skrip pengujian HTTP/Server Action langsung ke `http://localhost:3005` untuk seluruh 10 kasus uji validasi, cookie `HttpOnly` + `SameSite=lax`, cookie palsu, logout, dan penggunaan ulang cookie lama.
