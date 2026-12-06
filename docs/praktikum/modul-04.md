# Dokumen Teknis Modul 4: Next.js App Router

**Nama/NIM :** DWI SETIAWAN / 105224015  
**Repositori :** [Projek-Langit](https://github.com/dwis68811-prog/Projek-Langit) — berkas [`docs/praktikum/modul-04.md`](./modul-04.md)  
**Versi Next.js dan mode Cache Components (aktif/tidak) :** Next.js `16.3.8` (Turbopack), mode *Cache Components* **tidak aktif** (`next.config.ts` tidak menetapkan `cacheComponents: true` maupun `partialPrefetching: true`)

---

## 1. Peta Rute

### 1.1. Tabel Peta Rute Produk (`web-langit`)

| URL | Berkas di `app/` | Jenis Rute | Isi Halaman |
| :--- | :--- | :--- | :--- |
| `/` | [`app/page.tsx`](../../app/page.tsx) | Dinamis (`force-dynamic`) | Beranda Web Langit: hero observasi langit, katalog bintang terang, daftar fenomena langit, kalender pengamatan 12 bulan, dan formulir laporan pengamatan. |
| `/bintang/[id]` | [`app/bintang/[id]/page.tsx`](../../app/bintang/[id]/page.tsx) | Dinamis + SSG (`generateStaticParams`) | Halaman detail bintang berdasarkan slug `id` (data fisik, bulan terbaik, jam puncak, arah langit, cara menemukan, dan fakta unik). |
| `/bintang/tambah` | [`app/bintang/tambah/page.tsx`](../../app/bintang/tambah/page.tsx) | Dinamis (Server-rendered on demand) | Halaman terlindungi sesi untuk menambahkan entri bintang baru ke katalog. |
| `/fenomena/[id]` | [`app/fenomena/[id]/page.tsx`](../../app/fenomena/[id]/page.tsx) | Dinamis + SSG (`generateStaticParams`) | Halaman panduan pengamatan fenomena langit berdasarkan slug `id` (waktu puncak, periode aktif, arah pandang, alat observasi, dan tips). |
| `/fitur/[id]` | [`app/fitur/[id]/page.tsx`](../../app/fitur/[id]/page.tsx) | Dinamis + SSG (`generateStaticParams`) | Rute pengalihan (*redirect*) permanen alur lama menuju `/bintang/[id]` menggunakan `redirect()` dari `next/navigation`. |
| `/latihan-audit` | [`app/latihan-audit/page.tsx`](../../app/latihan-audit/page.tsx) | Statis | Halaman latihan audit aksesibilitas dari Modul 2. |
| `/masuk` | [`app/masuk/page.tsx`](../../app/masuk/page.tsx) | Statis | Halaman autentikasi pengelola katalog Web Langit. |
| `/_not-found` | Bawaan Next.js | Khusus (Statis) | Halaman 404 bawaan Next.js untuk URL tingkat akar yang tidak cocok dengan rute mana pun. |

### 1.2. Potongan Tabel Rute dari Keluaran `npm run build`

Berikut keluaran aktual tabel rute dari perintah `npm run build` pada Next.js `16.3.8` (Turbopack):

```text
Route (app)
┌ ƒ /
├ ○ /_not-found
├   /bintang/[id]
│ ├ ● /bintang/sirius
│ ├ ● /bintang/betelgeuse
│ ├ ● /bintang/canopus
│ └ ● [+5 more paths]
├ ƒ /bintang/tambah
├   /fenomena/[id]
│ ├ ● /fenomena/hujan-meteor-perseid
│ ├ ● /fenomena/hujan-meteor-geminid
│ ├ ● /fenomena/supermoon-perigee
│ └ ● [+2 more paths]
├   /fitur/[id]
│ ├ ● /fitur/sirius
│ ├ ● /fitur/betelgeuse
│ ├ ● /fitur/canopus
│ └ ● [+5 more paths]
├ ○ /latihan-audit
└ ○ /masuk


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
●  (SSG)      prerendered as static HTML (uses generateStaticParams)
ƒ  (Dynamic)  server-rendered on demand
```

---

## 2. Layout, Template, dan Berkas Khusus

### 2.1. Pohon Folder `app/` Akhir

```text
app/
├── favicon.ico
├── globals.css
├── layout.tsx
├── page.tsx
├── bintang/
│   ├── actions.ts
│   ├── tambah/
│   │   └── page.tsx
│   └── [id]/
│       ├── not-found.tsx
│       └── page.tsx
├── fenomena/
│   └── [id]/
│       ├── not-found.tsx
│       └── page.tsx
├── fitur/
│   └── [id]/
│       ├── not-found.tsx
│       └── page.tsx
├── latihan-audit/
│   └── page.tsx
└── masuk/
    ├── actions.ts
    └── page.tsx
```

### 2.2. Perilaku `layout.tsx` vs `template.tsx` dan Berkas Khusus

1. **Root Layout (`app/layout.tsx`):**
   - Mendefinisikan `RootLayout` dengan elemen wajib `<html>` (`lang="id"`) dan `<body>`, memuat font Google `Geist` dan `Geist_Mono`, serta metadata global Web Langit.
   - `layout.tsx` dipertahankan (*persisted*) di antara navigasi antarrute menggunakan `<Link>` dari `next/link`, sehingga *state* komponen klien di dalamnya tidak dipasang ulang saat berpindah halaman.
2. **Perbandingan Teoretis `layout.tsx` vs `template.tsx`:**
   - Secara mekanisme App Router, `template.tsx` dibungkus di dalam `layout.tsx` dan diberi `key` unik per segmen anak, sehingga seluruh komponen di dalam `template.tsx` akan di-*remount* (dipasang ulang) setiap kali pengguna bernavigasi antar segmen anak dan *state* kliennya kembali ke nilai awal.
   - Pada repositori `web-langit` saat ini, `template.tsx` (misalnya pada segmen katalog), `loading.tsx`, `error.tsx`, dan `app/not-found.tsx` tingkat akar **belum dibuat** pada basis kode produk. Sebaliknya, berkas khusus `not-found.tsx` sudah ditempatkan pada setiap segmen rute dinamis:
     - [`app/bintang/[id]/not-found.tsx`](../../app/bintang/[id]/not-found.tsx)
     - [`app/fenomena/[id]/not-found.tsx`](../../app/fenomena/[id]/not-found.tsx)
     - [`app/fitur/[id]/not-found.tsx`](../../app/fitur/[id]/not-found.tsx)
3. **Catatan Jujur Bukti Visual (Layout vs Template, `loading.tsx`, dan `error.tsx`):**
   - Tangkapan layar uji `layout` vs `template` serta tangkapan layar `loading.tsx` dan `error.tsx` (mode *dev* maupun produksi) **tidak dilampirkan** karena berkas `template.tsx`, `loading.tsx`, `error.tsx`, serta folder uji sementara `/uji` tidak tersedia pada repositori `web-langit` ini. Tidak ada bukti visual yang direkayasa.

---

## 3. Rute Dinamis dan Validasi `params`

### 3.1. Tabel Uji URL Rute Dinamis dan `curl.exe`

Pengujian dilakukan langsung terhadap server produksi Next.js (`node ./node_modules/next/dist/bin/next start -p 3009`) menggunakan `curl.exe -s -o NUL -w "%{http_code}"`:

| URL Uji | Hasil yang Diharapkan | Hasil Aktual | Kode Status `curl.exe` |
| :--- | :--- | :--- | :---: |
| `/bintang/sirius` | Menampilkan detail bintang Sirius (`Alpha Canis Majoris`) | Halaman detail bintang Sirius tampil (hasil SSG `generateStaticParams`). | `200` |
| `/bintang/abc` | Menampilkan `not-found.tsx` segmen bintang (`Bintang Tidak Ditemukan`) | `dataBintang.find` tidak menemukan kecocokan, `notFound()` dipanggil dan merender `app/bintang/[id]/not-found.tsx`. | `404` |
| `/bintang/999` | Menampilkan `not-found.tsx` segmen bintang (`Bintang Tidak Ditemukan`) | `dataBintang.find` tidak menemukan kecocokan, `notFound()` dipanggil dan merender `app/bintang/[id]/not-found.tsx`. | `404` |
| `/fenomena/hujan-meteor-perseid` | Menampilkan detail fenomena Hujan Meteor Perseid | Halaman panduan pengamatan Perseid tampil (hasil SSG `generateStaticParams`). | `200` |
| `/fenomena/tidak-ada` | Menampilkan `not-found.tsx` segmen fenomena (`Fenomena Tidak Ditemukan`) | `dataFenomena.find` tidak menemukan kecocokan, `notFound()` dipanggil dan merender `app/fenomena/[id]/not-found.tsx`. | `404` |
| `/fitur/sirius` | Mengalihkan rute lama `/fitur/[id]` ke `/bintang/[id]` | `redirect("/bintang/sirius")` mengirim respons pengalihan menuju `/bintang/sirius`. | `307` |
| `/tidak-ada` | Menampilkan halaman 404 global Next.js | Tidak ada rute yang cocok; Next.js merender `/_not-found` bawaan. | `404` |

### 3.2. Penjelasan Aturan Validasi `params`

1. **`params` Bertipe `Promise` dan Wajib `await`:**
   - Pada [`app/bintang/[id]/page.tsx`](../../app/bintang/[id]/page.tsx), [`app/fenomena/[id]/page.tsx`](../../app/fenomena/[id]/page.tsx), dan [`app/fitur/[id]/page.tsx`](../../app/fitur/[id]/page.tsx), prop `params` didefinisikan bertipe `Promise<{ id: string }>` dan selalu dibaca menggunakan `const { id } = await params;` di dalam fungsi `async` Server Component maupun `generateMetadata`.
2. **Validasi Kecocokan Slug & Penanganan `notFound()`:**
   - Berbeda dari contoh numerik (`^[1-9]\d*$`), produk Web Langit menggunakan pengenal berupa *slug string* (misalnya `"sirius"`, `"betelgeuse"`, `"hujan-meteor-perseid"`).
   - Validasi dilakukan dengan mencocokkan nilai `id` secara ketat (`===`) terhadap entri terdaftar di [`lib/data.ts`](../../lib/data.ts):
     ```ts
     const { id } = await params;
     const bintang = dataBintang.find((b) => b.id === id);

     if (!bintang) {
       notFound();
     }
     ```
   - Karena fungsi `notFound()` dari `next/navigation` bertipe balik `never`, TypeScript menjamin variabel `bintang` (maupun `fenomena`) setelah kondisi `if (!bintang)` pasti terisi dan aman dirender. Ketika `id` tidak terdaftar (seperti `/bintang/abc`, `/bintang/999`, atau `/fenomena/tidak-ada`), eksekusi langsung berhenti dan merender `not-found.tsx` pada segmen yang bersangkutan dengan kode status HTTP `404`.
3. **Prerender `generateStaticParams`:**
   - Ketiga rute dinamis mengekspor `generateStaticParams()` yang mengembalikan daftar `{ id }` dari `dataBintang` (8 entri awal) dan `dataFenomena` (5 entri), sehingga rute yang dikenal langsung di-prerender menjadi HTML statis (`● (SSG)`) saat `npm run build`.

---

## 4. Pembagian Server dan Client Components

### 4.1. Tabel Pembagian Komponen dan Berkas

| Komponen / Berkas | Jenis | Alasan Teknis |
| :--- | :--- | :--- |
| [`app/layout.tsx`](../../app/layout.tsx) (`RootLayout`) | Server Component | Menyediakan metadata global, pemuatan font `next/font/google`, serta kerangka `<html>` dan `<body>` tanpa *state* atau API peramban. |
| [`app/page.tsx`](../../app/page.tsx) (`BerandaWebLangit`) | Server Component | Membaca `dataBintang`, `dataFenomena`, dan `dataJadwalBulan` langsung di server dan merender HTML tanpa mengirimkan bundel logika data ke klien. |
| [`app/bintang/[id]/page.tsx`](../../app/bintang/[id]/page.tsx) (`DetailBintangPage`) | Server Component | Fungsi `async` yang melakukan `await params`, `generateMetadata`, pencarian data di server, dan memanggil `notFound()`. |
| [`app/bintang/[id]/not-found.tsx`](../../app/bintang/[id]/not-found.tsx) (`BintangNotFound`) | Server Component | Menampilkan UI galat 404 segmen bintang beserta daftar tautan `dataBintang.slice(0, 6)` secara statis/server tanpa hook klien. |
| [`app/fenomena/[id]/page.tsx`](../../app/fenomena/[id]/page.tsx) (`DetailFenomenaPage`) | Server Component | Fungsi `async` yang melakukan `await params`, `generateMetadata`, pencarian `dataFenomena`, dan `notFound()`. |
| [`app/fenomena/[id]/not-found.tsx`](../../app/fenomena/[id]/not-found.tsx) (`FenomenaNotFound`) | Server Component | Menampilkan pesan 404 segmen fenomena dan tautan `dataFenomena` dari server tanpa *state* peramban. |
| [`app/fitur/[id]/page.tsx`](../../app/fitur/[id]/page.tsx) (`FiturRedirectPage`) | Server Component | Melakukan `await params` dan memanggil `redirect(\`/bintang/\${id}\`)` di sisi server. |
| [`app/fitur/[id]/not-found.tsx`](../../app/fitur/[id]/not-found.tsx) (`FiturNotFound`) | Server Component | Tampilan 404 khusus segmen `/fitur/[id]` tanpa interaksi klien. |
| [`app/latihan-audit/page.tsx`](../../app/latihan-audit/page.tsx) (`LatihanAudit`) | Server Component | Tampilan statis halaman latihan aksesibilitas tanpa *state* atau *event handler* React. |
| [`app/bintang/tambah/page.tsx`](../../app/bintang/tambah/page.tsx) (`HalamanTambahBintang`) | Server Component | Memeriksa sesi server via `await bacaSesi()`, melakukan `redirect("/masuk")` bila tidak sah, dan menyisipkan Client Component `<FormBintang />`. |
| [`app/masuk/page.tsx`](../../app/masuk/page.tsx) (`HalamanMasuk`) | Server Component | Kerangka halaman masuk yang merender Client Component `<FormMasuk />` pada posisi daun. |
| [`components/FormBintang.tsx`](../../components/FormBintang.tsx) (`FormBintang`) | Client Component (`"use client"`) | Menggunakan hook `useActionState(simpanBintang, awal)` untuk menangani status pending dan pesan galat formulir di peramban. |
| [`components/FormMasuk.tsx`](../../components/FormMasuk.tsx) (`FormMasuk`) | Client Component (`"use client"`) | Menggunakan hook `useActionState(masuk, awal)` untuk menampilkan galat validasi login di peramban. |
| [`app/bintang/actions.ts`](../../app/bintang/actions.ts) | Server Actions (`"use server"`) | Menjalankan mutasi `simpanBintang` di server, memverifikasi `bacaSesi()`, validasi Zod, `revalidatePath`, dan `redirect`. |
| [`app/masuk/actions.ts`](../../app/masuk/actions.ts) | Server Actions (`"use server"`) | Menjalankan aksi autentikasi `masuk` dan `keluar` serta verifikasi kredensial `.env.local` di server. |
| [`lib/sesi.ts`](../../lib/sesi.ts) | Modul khusus server (`import "server-only"`) | Mengakses `cookies()` dari `next/headers` dan penyimpanan sesi di memori server; dilarang diimpor oleh Client Component. |
| [`lib/data.ts`](../../lib/data.ts) | Modul data (tanpa `"server-only"`) | Menyimpan tipe dan data katalog (`dataBintang`, `dataFenomena`, `dataJadwalBulan`, `tambahBintang`) yang dikonsumsi oleh Server Components dan Server Actions. |
| [`lib/skema.ts`](../../lib/skema.ts) & [`lib/status-form.ts`](../../lib/status-form.ts) | Modul bersama | Berisi skema Zod (`RASI_PILIHAN`, `skemaBintang`, `skemaMasuk`) dan tipe `StatusForm` yang aman dipakai di server maupun Client Component. |
| [`proxy.ts`](../../proxy.ts) | Proxy Next.js 16 | Pemeriksaan awal keberadaan cookie `sesi` pada rute `/bintang/tambah` sebelum halaman dirender. |

### 4.2. Status Pembatas `server-only` pada `lib/data.ts` dan `lib/sesi.ts`

- Paket `server-only` (`^0.0.1`) sudah terpasang pada [`package.json`](../../package.json) dan diterapkan pada baris pertama [`lib/sesi.ts`](../../lib/sesi.ts) (`import "server-only";`). Jika berkas yang bertanda `"use client"` mencoba mengimpor `lib/sesi.ts`, bundler Next.js akan menggagalkan kompilasi pada waktu *build* karena pelanggaran batas server–klien.
- Pada [`lib/data.ts`](../../lib/data.ts), direktif `import "server-only";` **belum ditambahkan** pada kondisi kode saat ini. Karena itu, eksperimen pemaksaan galat *build* dengan mengimpor `lib/data.ts` dari Client Component tidak dijalankan. Meski demikian, seluruh pemanggil `lib/data.ts` pada kode saat ini (`app/page.tsx`, `app/bintang/[id]/page.tsx`, `app/fenomena/[id]/page.tsx`, `app/fitur/[id]/page.tsx`, berkas `not-found.tsx`, dan `app/bintang/actions.ts`) berada murni di sisi server, sementara `"use client"` hanya dipasang sedalam mungkin pada `FormBintang.tsx` dan `FormMasuk.tsx`.

---

## 5. Verifikasi

Seluruh pemeriksaan dijalankan langsung pada direktori root `d:\web-langit` setelah kondisi kode akhir:

1. **Pemeriksaan Tipe (`npx tsc --noEmit`)**
   - **Status:** Lulus tanpa galat (exit code `0`, tidak ada kesalahan tipe TypeScript).
2. **Pemeriksaan Linter (`npm run lint`)**
   - **Status:** Lulus dengan `0 errors` dan `1 warning` bawaan dari halaman latihan Modul 2:
     ```text
     D:\web-langit\app\latihan-audit\page.tsx
       7:7  warning  Using `<img>` could result in slower LCP and higher bandwidth. Consider using `<Image />` from `next/image` or a custom image loader to automatically optimize images. This may incur additional usage or cost from your provider. See: https://nextjs.org/docs/messages/no-img-element  @next/next/no-img-element

     ✖ 1 problem (0 errors, 1 warning)
     ```
3. **Build Produksi (`npm run build`)**
   - **Status:** Lulus penuh dengan exit code `0`:
     ```text
     ▲ Next.js 16.3.8 (Turbopack)
     - Environments: .env.local
     ✓ Running next.config.ts took 1466ms

       Creating an optimized production build ...
     ✓ Compiled successfully in 1708ms
       Running TypeScript ...
       Finished TypeScript in 4.4s ...
       Collecting page data using 7 workers ...
     ✓ Generating static pages using 7 workers (27/27) in 870ms
       Finalizing page optimization ...
     ```
   - Menghasilkan 27 halaman statis/SSG serta rute dinamis `/`, `/bintang/tambah`, dan `ƒ Proxy (Middleware)` (tabel rute lengkap tercantum pada Bagian 1.2).

---

## 6. Kendala dan Penyelesaian

| No | Kendala | Penyebab | Penyelesaian |
| :-: | :--- | :--- | :--- |
| 1 | Beberapa berkas latihan spesifik Modul 4 (`app/tentang/page.tsx`, `template.tsx`, `loading.tsx`, `error.tsx`, `app/not-found.tsx`, `TautanNav`, dan `KolomCatatan`) serta tangkapan layar mode *dev*/produksi tidak tersedia di repositori produk `web-langit`. | Repositori `web-langit` menggunakan rute domain astronomi (`/bintang/[id]`, `/fenomena/[id]`, `/fitur/[id]`) dan sudah berada pada tahap implementasi Modul 5 tanpa menyertakan folder latihan `/uji`. | Mendokumentasikan struktur rute, segmen `not-found.tsx`, serta perilaku nyata yang ada di repositori secara jujur, sekaligus menjelaskan konsep `layout` vs `template` tanpa mengarang bukti atau tangkapan layar yang tidak ada. |
| 2 | `lib/data.ts` belum memakai `import "server-only"` (yang sudah memakainya adalah `lib/sesi.ts`). | Pada implementasi saat ini, `import "server-only"` baru dipasang pada modul sesi/cookie, sedangkan modul data dibiarkan agar dapat dikonsumsi langsung di Server Components. | Mencatat status penerapan `server-only` apa adanya pada Bagian 4.2 dan memastikan tidak ada Client Component yang mengimpor `lib/data.ts`. |
| 3 | Muncul 1 peringatan ESLint (`@next/next/no-img-element`) saat `npm run lint`. | Elemen `<img>` digunakan pada `app/latihan-audit/page.tsx` baris 7 untuk keperluan latihan audit aksesibilitas Modul 2. | Peringatan tersebut tidak menggagalkan lint (`0 errors`) maupun `npm run build`, dan dicatat pada keluaran verifikasi Bagian 5. |

---

## 7. Catatan Pemanfaatan AI

- **Alat yang Digunakan:** Antigravity Coding Assistant.
- **Perintah Utama:** Membaca panduan Modul 4 (khususnya Bagian H), memeriksa seluruh berkas sumber dan konfigurasi di repositori produk `web-langit`, menjalankan verifikasi tipe, lint, build produksi, serta pengujian HTTP rute dengan `curl.exe`, lalu menyusun `docs/praktikum/modul-04.md`.
- **Bagian yang Digunakan:** Pemetaan rute dari `app/`, pohon direktori, tabel pembagian Server/Client Component, pencatatan hasil pengujian `curl.exe`, keluaran verifikasi `tsc`/`eslint`/`next build`, dan penyusunan dokumen teknis sesuai kerangka Modul 4.
- **Cara Verifikasi:**
  1. Memeriksa langsung isi seluruh berkas sumber terkait (`next.config.ts`, `package.json`, `app/layout.tsx`, `app/page.tsx`, `app/bintang/[id]/page.tsx`, `app/fenomena/[id]/page.tsx`, `app/fitur/[id]/page.tsx`, berkas `not-found.tsx`, `components/FormBintang.tsx`, `components/FormMasuk.tsx`, `lib/data.ts`, `lib/sesi.ts`, dan `proxy.ts`).
  2. Menjalankan `npx tsc --noEmit`, `npm run lint`, dan `npm run build` pada repositori dan mencocokkan seluruh keluarannya secara langsung.
  3. Menjalankan server produksi (`next start -p 3009`) dan menguji seluruh rute dengan `curl.exe -s -o NUL -w "%{http_code}"` untuk memastikan kode status HTTP (`200`, `307`, `404`) sesuai kenyataan.
