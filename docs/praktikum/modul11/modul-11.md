# Dokumen Teknis Modul 11 — Laboratorium Keamanan Aplikasi Web

**Nama/NIM :** Dwi Setiawan / 105224015  
**Repositori :** [Projek-Langit](https://github.com/dwis68811-prog/Projek-Langit) — berkas [`docs/praktikum/modul-11.md`](./modul-11.md)  

---

## 1. Pernyataan Batas Etis dan Lingkungan Uji

### 1.1. Pernyataan Batas Etis Pengujian
- **Target:** Pengujian keamanan hanya diarahkan ke aplikasi produk sendiri (**Web Langit — Pengamat Bintang**) yang berjalan pada `http://localhost` di lingkungan lokal yang dikendalikan penuh.
- **Lingkungan dan Data:** Seluruh pengujian hanya memakai akun dan data bintang rekaan dengan domain cadangan `contoh.test` (`pengguna-a`, `penjual-a`, `ani@contoh.test`, `budi@contoh.test`). Tidak ada pengiriman payload ke produk mahasiswa lain, situs kampus, situs hasil *deploy* pihak ketiga, atau layanan publik.
- **Tindakan Pengungkapan (*Responsible Disclosure*):** Apabila ditemukan celah keamanan pada repositori atau sistem milik orang lain saat membaca kode, celah tersebut tidak diuji/dieksploitasi dan dilaporkan secara pribadi kepada pemilik repositori atau asisten/dosen.

### 1.2. Lingkungan Uji Aktual
- **Node.js & npm:** Node.js `v24.21.0`, npm `11.19.0`
- **Next.js:** `16.3.8` (Turbopack, `cacheComponents: true`, `partialPrefetching: true`)
- **Better Auth & Prisma:** `better-auth@1.7.30`, `@prisma/client@7.10.1`
- **Vitest:** `3.2.7`
- **Status PostgreSQL Lokal (`localhost:5432`):** Tidak aktif saat sesi pengujian (`Test-NetConnection -Port 5432` mengembalikan `False`). Seluruh kontrol kode diuji melalui unit/integration test Vitest (dengan mock sesi dan Prisma), pemeriksaan statis (`tsc`, `eslint`, `git grep`), build produksi (`next build`), serta pengujian HTTP *header* langsung terhadap server Next.js lokal (`http://localhost:3011`).

---

## 2. Matriks Akses dan Uji Akses Tidak Sah

### 2.1. Matriks Akses Produk Web Langit (`lib/otorisasi.ts`)

Produk Web Langit tidak menggunakan peran `ADMIN`; hanya terdapat dua peran terautentikasi (`PENGGUNA` dan `PENJUAL`) selain `Tamu` (belum masuk):

| Aksi / Resource | Rute / Server Action | Tamu | `PENGGUNA` | `PENJUAL` |
| :--- | :--- | :---: | :---: | :---: |
| Melihat katalog & detail bintang publik | `GET /`, `/katalog`, `/bintang/[id]`, `GET /api/v1/bintang`, `GET /api/v1/bintang/[id]` | Ya (`200`) | Ya (`200`) | Ya (`200`) |
| Membuat kontribusi bintang (`bintang:buat`) | `POST /api/v1/bintang`, `simpanBintang` | `401` / pesan masuk | Ya (`201` / redirect) | Ya (`201` / redirect) |
| Mengubah kontribusi milik sendiri (`bintang:ubah-milik`) | `PATCH /api/v1/bintang/[id]` | `401` | `403` | Ya (`200`, wajib `pemilikId === pengguna.id`) |
| Menghapus kontribusi milik sendiri (`bintang:hapus-milik`) | `DELETE /api/v1/bintang/[id]`, `hapusKontribusi` | `401` / pesan masuk | Ya (`204`, wajib `pemilikId === pengguna.id`) | Ya (`204`, wajib `pemilikId === pengguna.id`) |
| Mengubah / menghapus kontribusi milik pengguna lain (IDOR) | `PATCH`/`DELETE /api/v1/bintang/[id]`, `hapusKontribusi` | `401` | `403` (`PATCH`) / `404` (`DELETE`) | `404` (`PATCH` & `DELETE`) |

### 2.2. Hasil Uji Akses Tidak Sah (`PATCH /api/v1/bintang/[id]`)

- **Mekanisme Kontrol di [`app/api/v1/bintang/[id]/route.ts`](../../app/api/v1/bintang/%5Bid%5D/route.ts) dan [`lib/layanan/bintang-milik.ts`](../../lib/layanan/bintang-milik.ts):**
  - Identitas `pengguna` diambil dari `await ambilSesi()` (bukan dari body request).
  - Bila bukan `PENJUAL` (`!boleh(pengguna, "bintang:ubah-milik")`), handler mencatat `akses_ditolak` dan menjawab `403`.
  - Pemeriksaan & pembaruan memakai `where: { id, ...cakupanBintang(pengguna) }` (`pemilikId: pengguna.id`) pada `findFirst` dan `updateMany`. Jika `count === 0` (objek milik pengguna lain maupun tidak ada), handler mencatat `akses_ditolak` dan mengembalikan `404` agar keberadaan ID milik orang lain tidak bocor.
- **Status Uji `curl` ke Server Hidup:** Belum dapat dijalankan terhadap database nyata (`docs/bukti/a01-sebelum.txt` dan `a01-sesudah.txt` tidak tersedia) karena PostgreSQL `localhost:5432` tidak aktif saat sesi pengujian.

### 2.3. Keluaran `npm run test:run` (Uji Vitest IDOR, Akses, dan Log)

```text
> web-langit@0.1.0 test:run
> vitest run

 RUN  v3.2.7 D:/web-langit

 ✓ tests/api/bintang.test.ts (11 tests) 53ms
 ✓ tests/eksternal/cuaca.test.ts (5 tests) 14ms
 ✓ tests/aksi/bintang-milik.test.ts (3 tests) 15ms
 ✓ tests/layanan/bintang-milik.test.ts (4 tests) 10ms
 ✓ tests/keamanan/log-dan-idor.test.ts (3 tests) 22ms
 ✓ tests/api/cuaca.test.ts (2 tests) 17ms
 ✓ tests/aksi/auth.test.ts (2 tests) 23ms

 Test Files  7 passed (7)
      Tests  30 passed (30)
```

- [`tests/api/bintang.test.ts`](../../tests/api/bintang.test.ts) menguji `401` (tanpa sesi), `422` (menolak `pemilikId` disisipkan di body `POST`), `403` (`PENGGUNA` memanggil `PATCH`), `404` (`PENJUAL` mengubah kontribusi bukan miliknya & `DELETE` bukan miliknya), serta `200`/`204` untuk pemilik sah.
- [`tests/layanan/bintang-milik.test.ts`](../../tests/layanan/bintang-milik.test.ts) memastikan `prisma.bintangKontribusi.updateMany` dan `deleteMany` selalu menyertakan `pemilikId: pengguna.id` di klausa `where`.
- [`tests/keamanan/log-dan-idor.test.ts`](../../tests/keamanan/log-dan-idor.test.ts) memastikan `PATCH` yang ditolak (`404` IDOR) ikut memanggil `catatKejadian("akses_ditolak", ...)` tanpa data sensitif.

---

## 3. Analisis dan Mitigasi Injection (A05)

### 3.1. SQL Injection
- **Pola Rentan (Teoretis pada Prisma):** Pemakaian `prisma.$queryRawUnsafe(\`... '${q}' ...\`)` menggabungkan input pengguna langsung ke string SQL sehingga payload seperti `%' OR 1=1 -- ` dapat mengubah struktur klausa `WHERE`.
- **Implementasi Aman pada Web Langit:** Seluruh akses basis data di [`lib/layanan/bintang-milik.ts`](../../lib/layanan/bintang-milik.ts) menggunakan query builder Prisma berparameter (`findFirst`, `findMany`, `findUnique`, `create`, `updateMany`, `deleteMany`), seperti:
  ```ts
  const hasil = await prisma.bintangKontribusi.findFirst({
    where: {
      nama: { equals: nama.trim(), mode: "insensitive" },
      ...(kecualiId ? { id: { not: kecualiId } } : {}),
    },
    select: { id: true },
  });
  ```
  Selain itu, endpoint daftar [`app/api/v1/bintang/route.ts`](../../app/api/v1/bintang/route.ts) tidak menerima parameter pencarian raw SQL `?q=`, dan parameter rute `[id]` pada [`app/api/v1/bintang/[id]/route.ts`](../../app/api/v1/bintang/%5Bid%5D/route.ts) divalidasi lebih dulu dengan regex `/^[a-z0-9]+(?:-[a-z0-9]+)*$/`.
- **Bukti Pemeriksaan Statis:**
  ```text
  $ git grep -n "dangerouslySetInnerHTML\|queryRawUnsafe\|executeRawUnsafe"
  (keluaran kosong — 0 temuan di seluruh repositori)
  ```
- **Catatan Jujur:** Pengujian payload SQLi langsung ke PostgreSQL (`a05-sql-sebelum.txt` / `a05-sql-sesudah.txt`) tidak dilakukan karena kode produk tidak mengandung `$queryRawUnsafe` maupun endpoint `?q=`, dan PostgreSQL lokal sedang tidak aktif.

### 3.2. Stored XSS
- **Analisis Titik Masuk & Output:** Teks kontribusi bintang (`nama`, `namaIlmiah`, `bulanTerbaik`, `ringkasan`) berasal dari masukan pengguna melalui formulir/API (`POST`/`PATCH`), divalidasi panjang serta tipe datanya oleh Zod di [`lib/skema.ts`](../../lib/skema.ts), dan dirender pada [`app/bintang/[id]/page.tsx`](../../app/bintang/%5Bid%5D/page.tsx) serta [`app/katalog/page.tsx`](../../app/katalog/page.tsx) menggunakan ekspresi JSX standar:
  ```tsx
  <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300">
    {bintang.ringkasan}
  </p>
  ```
- **Mitigasi:** React secara bawaan melakukan *HTML entity escaping* terhadap `{bintang.ringkasan}`, sehingga payload seperti `<img src=x onerror="alert('XSS')">` akan tampil sebagai teks biasa dan tidak dieksekusi sebagai DOM HTML. Hasil `git grep` juga mengonfirmasi `dangerouslySetInnerHTML` tidak pernah dipakai di berkas mana pun.
- **Catatan Jujur:** Tangkapan layar dialog alert XSS sengaja tidak dilampirkan karena tidak ada kode rentan `dangerouslySetInnerHTML` yang dijalankan terhadap database/browser selama sesi ini.

---

## 4. Konfigurasi dan Rantai Pasok (A02, A03)

### 4.1. Pemeriksaan Security Headers (`scripts/cek-header.mjs`)

Skrip [`scripts/cek-header.mjs`](../../scripts/cek-header.mjs) dijalankan terhadap server Next.js lokal (`TARGET=http://localhost:3011/`) sebelum dan sesudah [`next.config.ts`](../../next.config.ts) diperbarui:

- **Sebelum (`docs/bukti/a02-sebelum.txt`):**
  ```text
  HILANG content-security-policy
  HILANG x-content-type-options
  HILANG referrer-policy
  HILANG permissions-policy
  BOCOR x-powered-by: Next.js
  ```
- **Sesudah (`docs/bukti/a02-sesudah.txt`, `EXIT:0`):**
  ```text
  OK   content-security-policy
  OK   x-content-type-options
  OK   referrer-policy
  OK   permissions-policy
  ```
  Keluaran `curl.exe -sI http://localhost:3011/` setelah pembaruan menunjukkan `X-Powered-By` telah hilang dan keempat *security header* dikirim:
  ```http
  HTTP/1.1 200 OK
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  ```
  *(Pada mode produksi `NODE_ENV !== "development"`, `'unsafe-eval'` otomatis tidak disertakan pada `script-src`.)*

### 4.2. Isi CSP dan Alasannya
- **Konfigurasi di [`next.config.ts`](../../next.config.ts):**
  - `poweredByHeader: false` menghapus header `X-Powered-By: Next.js` agar tidak mempermudah *fingerprinting* kerangka kerja.
  - `default-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`, `img-src 'self' blob: data:`, `style-src 'self' 'unsafe-inline'`, dan `script-src 'self' 'unsafe-inline'` (ditambah `'unsafe-eval'` hanya di mode `development` untuk React debug overlay).
- **Alasan Memilih CSP Statis Dibanding Nonce:** Proyek mengaktifkan `cacheComponents: true` dan `partialPrefetching: true`. Memasang CSP berbasis *nonce* di `proxy.ts` mewajibkan setiap permintaan membangkitkan header dinamis sehingga memaksa seluruh halaman dirender dinamis dan membatalkan manfaat *static shell* Cache Components. CSP statis membatasi asal skrip, mencegah *clickjacking* (`frame-ancestors 'none'`), dan mencegah pengiriman formulir ke origin eksternal sambil menjaga kompatibilitas *static shell*.

### 4.3. Pemeriksaan Secrets dan Audit Dependensi (A03)
- **Pemeriksaan Secrets (Hasil Nyata):**
  - `git ls-files | Select-String -Pattern "\.env"` → hanya `.env.example` (tidak ada `.env` atau `.env.local` yang terlacak Git).
  - `git log --all --oneline -- .env .env.local` → kosong (riwayat Git bersih dari berkas environment rahasia).
  - `Select-String -Path .env.local -Pattern "NEXT_PUBLIC_"` → kosong (tidak ada variabel rahasia berawalan `NEXT_PUBLIC_` yang berisiko masuk ke bundel JavaScript klien).
  - [`.gitignore`](../../.gitignore) mengecualikan `.env*` (kecuali `!.env.example`) dan `.lab/`.
- **Pemeriksaan Paket & Audit Dependensi (Hasil Nyata):**
  - `package-lock.json` tersimpan di repositori; `npm ls next better-auth @prisma/client` menghasilkan:
    - `next@16.3.8`
    - `better-auth@1.7.30`
    - `@prisma/client@7.10.1`
  - Saat menjalankan `npm audit --omit=dev --audit-level=high` dan `npm audit signatures`, klien npm gagal menghubungi `registry.npmjs.org` (`read ECONNRESET` / `audit endpoint returned an error`). Oleh karena itu, status kerentanan dari registry npm dicatat sebagai **belum dapat diverifikasi secara daring** pada sesi ini dan perlu dijalankan ulang ketika koneksi registry npm tersedia.

---

## 5. Autentikasi dan Log (A07, A09)

### 5.1. Pembatasan Percobaan Login (`rateLimit`) dan Pesan Netral (A07)
- Pada [`lib/auth.ts`](../../lib/auth.ts), Better Auth dikonfigurasi dengan:
  ```ts
  rateLimit: {
    enabled: true,
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
    },
  }
  ```
- **Alasan Batas 5 Percobaan / 60 Detik:** Lebih ketat dibanding bawaan per-10-detik agar tebakan kata sandi berulang ditahan selama satu menit penuh dengan status `429` dan header `X-Retry-After`. Pada aksi masuk [`app/masuk/actions.ts`](../../app/masuk/actions.ts), kredensial yang tidak valid juga mengembalikan pesan seragam `"Email atau kata sandi salah."` (terverifikasi pada [`tests/aksi/auth.test.ts`](../../tests/aksi/auth.test.ts)) agar keberadaan akun tidak bocor.
- **Catatan Jujur Uji 8 Percobaan Login:** Simulasi `8x curl` ke `/api/auth/sign-in/email` sebelum dan sesudah (`a07-sebelum.txt` / `a07-sesudah.txt`) belum dapat dieksekusi end-to-end karena PostgreSQL lokal pada `localhost:5432` sedang tidak berjalan.

### 5.2. Log Keamanan Terstruktur (`lib/log-keamanan.ts`) (A09)
- Modul [`lib/log-keamanan.ts`](../../lib/log-keamanan.ts) (`import "server-only"`) menyediakan `catatKejadian(jenis, data)` dan `samarkanEmail(email)`. Setiap kejadian ditulis sebagai **satu baris JSON** via `console.warn(JSON.stringify(...))` sehingga karakter baris baru (`\n`) otomatis di-*escape* dan penyerang tidak dapat menyisipkan baris log palsu.
- **Kejadian `akses_ditolak` (Hasil Nyata dari `stderr` Vitest):**
  ```json
  {"waktu":"2026-12-17T14:39:19.228Z","jenis":"akses_ditolak","userId":"pengguna-a","rute":"PATCH /api/v1/bintang/[id]"}
  {"waktu":"2026-12-17T14:39:19.234Z","jenis":"akses_ditolak","userId":"penjual-a","bintangId":"bintang-milik-orang-lain","rute":"PATCH /api/v1/bintang/[id]"}
  {"waktu":"2026-12-17T14:39:20.216Z","jenis":"akses_ditolak","userId":"pengguna-a","bintangId":"bintang-orang-lain","rute":"Action hapusKontribusi"}
  ```
- **Contoh Kejadian `login_gagal` (Hasil Nyata dari Uji [`tests/keamanan/log-dan-idor.test.ts`](../../tests/keamanan/log-dan-idor.test.ts)):**
  - `samarkanEmail("ani@contoh.test")` menghasilkan `"a***@contoh.test"`.
  - `catatKejadian("login_gagal", ...)` menghasilkan satu baris JSON dengan `waktu`, `jenis: "login_gagal"`, `email: "a***@contoh.test"`, dan `rute` yang bebas *newline* mentah.
- **Data yang Sengaja Tidak Dicatat:** Kata sandi, isi cookie sesi, token sesi, `BETTER_AUTH_SECRET`, dan alamat email utuh tidak pernah dikirim ke `catatKejadian`.

---

## 6. Ringkasan Risiko

Tabel evaluasi lengkap untuk **6 kategori OWASP Top 10:2025** (`A01`, `A02`, `A03`, `A05 SQL & XSS`, `A07`, `A09`) beserta bukti sebelum/sesudah dan daftar risiko yang belum ditutup tercantum pada [`docs/keamanan.md`](../keamanan.md).

Ringkasan risiko yang belum ditutup saat ini:
1. Uji *end-to-end* langsung terhadap PostgreSQL (`curl` IDOR, `8x` tebakan login `429`, dan SQLi query) tertunda karena PostgreSQL lokal (`localhost:5432`) belum aktif.
2. `npm audit` dan `npm audit signatures` belum memperoleh respons dari registry npm akibat `ECONNRESET`.
3. CSP statis masih menyertakan `'unsafe-inline'` (untuk menjaga kompatibilitas *static shell* `cacheComponents: true`).
4. Penyimpanan *rate limit* Better Auth masih berbasis memori proses, dan `Strict-Transport-Security` baru akan ditambahkan saat produk menggunakan HTTPS produksi.

---

## 7. Catatan Pemanfaatan AI

- **Alat yang Digunakan:** Antigravity Coding Assistant.
- **Perintah Utama:** Mengaudit implementasi keamanan produk Web Langit, menambahkan [`scripts/cek-header.mjs`](../../scripts/cek-header.mjs), konfigurasi *security headers* & CSP di [`next.config.ts`](../../next.config.ts), modul [`lib/log-keamanan.ts`](../../lib/log-keamanan.ts), konfigurasi `rateLimit` & hook di [`lib/auth.ts`](../../lib/auth.ts), pencatatan `akses_ditolak` pada Route Handler dan Server Action, serta menyusun [`docs/keamanan.md`](../keamanan.md) dan [`docs/praktikum/modul-11.md`](./modul-11.md).
- **Bagian yang Dihasilkan / Dibantu AI:** Penambahan kode mitigasi A02/A07/A09, berkas [`tests/keamanan/log-dan-idor.test.ts`](../../tests/keamanan/log-dan-idor.test.ts), tabel risiko `docs/keamanan.md`, serta penyusunan dokumen teknis ini.
- **Cara Memverifikasi:**
  1. Menjalankan `node scripts/cek-header.mjs` sebelum dan sesudah perubahan `next.config.ts` terhadap server lokal (`http://localhost:3011/`) sehingga menghasilkan [`docs/bukti/a02-sebelum.txt`](../bukti/a02-sebelum.txt) (`EXIT:1`) dan [`docs/bukti/a02-sesudah.txt`](../bukti/a02-sesudah.txt) (`EXIT:0`), diperkuat `curl.exe -sI`.
  2. Menjalankan `npx tsc --noEmit` (lulus), `npm run lint` (`0 errors`, 1 warning `<img>` bawaan di `app/latihan-audit/page.tsx`), `npm run test:run` (**7 file uji, 30 tes lulus**), dan `npm run build` (lulus menghasilkan 36 rute/halaman dengan env build placeholder di memori).
  3. Memeriksa kebersihan repositori dan pola rentan dengan `git grep -n "dangerouslySetInnerHTML\|queryRawUnsafe\|executeRawUnsafe"`, `git ls-files`, `git log --all --oneline -- .env .env.local`, dan pemeriksaan `NEXT_PUBLIC_` di `.env.local`.
  4. Mencatat kondisi nyata kegagalan jaringan `npm audit` (`ECONNRESET`) dan ketidakaktifan PostgreSQL `localhost:5432` apa adanya tanpa bukti fiktif.
