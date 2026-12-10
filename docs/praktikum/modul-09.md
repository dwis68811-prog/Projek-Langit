# Dokumen Teknis Modul 9 — Konsumsi Layanan dan Pengujian API

**Nama/NIM:** Dwi Setiawan / 105224015

**Repositori:** https://github.com/dwis68811-prog/Projek-Langit

> **Status dokumen:** Draf berdasarkan pemeriksaan repositori. UI katalog, keadaan
> memuat/galat, dan integrasi kartu cuaca sudah dibuat untuk demonstrasi. Bagian yang
> belum dapat dibuktikan ditandai `[ISI: ...]`; jangan mengganti penanda tersebut
> dengan hasil perkiraan. Route API, Cache Components, OpenAPI, dan Vitest masih
> belum tersedia.

### Gambaran proyek yang diperiksa

Produk ini adalah **Web Langit**, panduan observasi astronomi dengan katalog bintang,
fenomena langit, dan jadwal pengamatan. Proyek memakai Next.js `16.3.8`, React
`19.2.8`, TypeScript, dan Zod dengan deklarasi dependensi `^4.6.7`. Data katalog
didefinisikan di `lib/data.ts`; skema masukan bintang dan daftar pilihan rasi berada
di `lib/skema.ts`.

Rute halaman yang ditemukan meliputi `/`, `/katalog`, `/bintang/tambah`,
`/bintang/[id]`, `/fenomena/[id]`, `/fitur/[id]`, `/latihan-audit`, dan `/masuk`.
Rute halaman dinamis tersebut bukan REST API. Formulir tambah bintang memakai
Server Action `simpanBintang`: memeriksa sesi, memvalidasi masukan, menolak nama
duplikat, menambahkan data, lalu memanggil `revalidatePath` dan mengarahkan ke
halaman detail. Data bintang dan sesi saat ini disimpan di memori proses, bukan di
Prisma/PostgreSQL.

## 1. Layanan Eksternal

### Layanan dan implementasi

- **Nama:** Open-Meteo Weather Forecast API.
- **Dokumentasi:** <https://open-meteo.com/en/docs>.
- **Data yang diambil:** suhu udara terkini (`temperature_2m`) dan waktu
  pengamatan (`time`) untuk koordinat sekitar Universitas Pertamina
  (latitude `-6.23`, longitude `106.78`, zona waktu `Asia/Jakarta`).
- **Ketentuan:** layanan tanpa kunci API untuk penggunaan praktikum sesuai ketentuan
  penyedia; batasi permintaan dan periksa ketentuan terkini sebelum digunakan.
- **Environment variable:** `CUACA_API_URL`. Jangan menaruh URL/kunci rahasia pada
  variabel `NEXT_PUBLIC_*`.

Isi `.env.example` saat ini:

```dotenv
DEMO_EMAIL=
DEMO_KATA_SANDI=
CUACA_API_URL=
```

`.env.example` sudah dikecualikan dari aturan `.env*` di `.gitignore`. Jangan
menaruh nilai rahasia di template; `.env.local` dan `.env.test` tidak boleh
di-commit.

### Implementasi dan hasil verifikasi

`lib/eksternal/cuaca.ts` memanggil layanan dari server menggunakan
`AbortSignal.timeout(3000)`, memeriksa `res.ok`, memvalidasi JSON dengan Zod, dan
mengembalikan `null` setelah mencatat status/galat bila permintaan gagal.
`components/KartuCuaca.tsx` menampilkan suhu atau pesan kondisi sebagian. Integrasi
ini pernah diperiksa manual di browser terhadap layanan nyata dan saat URL layanan
diarahkan ke domain `.invalid`; uji otomatis dengan tiruan belum tersedia.

Belum ditemukan `app/api/v1/cuaca/route.ts`. Karena itu respons HTTP `503 Problem
Details`, header `Cache-Control: no-store`, dan keluaran `curl` endpoint belum
tersedia.

**Keluaran `curl -i http://localhost:3000/api/v1/cuaca`, kondisi berhasil (200):**

```text
[ISI: Tempelkan keluaran aktual setelah endpoint tersedia dan diuji]
```

**Keluaran kondisi gagal (503 `application/problem+json`):**

```text
[ISI: Tempelkan keluaran aktual setelah CUACA_API_URL diarahkan sementara ke domain .invalid]
```

## 2. Strategi Cache

### Kondisi konfigurasi saat ini

`next.config.ts` saat ini hanya berisi konfigurasi kosong dan belum mengaktifkan
`cacheComponents` atau `partialPrefetching`. Halaman beranda mengatur
`dynamic = "force-dynamic"`. Belum ditemukan fungsi katalog dengan `"use cache"`,
`cacheLife`, atau `cacheTag`.

Data bintang berada pada `lib/data.ts` sebagai data di memori (`globalThis`), bukan
kueri Prisma/PostgreSQL. Data yang ditambahkan melalui formulir juga berada di
penyimpanan memori proses, bukan penyimpanan persisten. Aksi tambah bintang di
`app/bintang/actions.ts` saat ini memanggil `revalidatePath`, bukan
`revalidateTag`.

| Data | Klasifikasi | Keadaan cache terverifikasi | Target/keputusan |
|---|---|---|---|
| Katalog bintang | Data katalog yang ditampilkan ke semua pengunjung | Belum memakai Cache Components; sumbernya data di memori | Jika katalog diubah menjadi data bersama yang stabil, evaluasi `cacheLife("hours")` dan tag `bintang`; batalkan tag setelah mutasi berhasil |
| Sesi masuk | Data terkait pengguna | Disimpan dalam `Map` di memori oleh `lib/sesi.ts`; bukan data katalog bersama | Jangan masukkan ke cache bersama |
| Suhu Open-Meteo | Data terkini dari layanan eksternal | Diambil di server tanpa pengaturan cache eksplisit; ditampilkan dalam batas `<Suspense>` | Jangan cache sebagai katalog bersama; kegagalan cuaca tidak menghalangi katalog |

### Pengamatan

Belum ada label waktu pengambilan katalog maupun integrasi `PATCH` API untuk
mengamati revalidasi. Isi waktu hanya setelah fitur dan pengamatan manual tersedia:

1. Waktu awal dan setelah tiga kali muat ulang: `[ISI: waktu aktual]`.
2. Waktu setelah `PATCH` berhasil: `[ISI: waktu aktual dan identitas data uji]`.
3. Muat ulang pertama setelah mutasi: `[ISI: waktu aktual]`.
4. Muat ulang kedua setelah mutasi: `[ISI: waktu aktual]`.

Dengan `revalidateTag(tag, "max")`, entri ditandai stale dan dapat disajikan sambil
diperbarui; catat hasil yang benar-benar diamati, bukan hasil yang diharapkan saja.

## 3. Kondisi Antarmuka

Rute `app/katalog/` menampilkan daftar bintang. `loading.tsx` menyediakan kerangka
halaman, `error.tsx` menangani galat segmen dengan tombol Coba lagi, dan kartu cuaca
berjalan dalam batas `<Suspense>` sendiri. Saat layanan gagal, kartu cuaca
menampilkan pesan `role="status"` dan daftar bintang tetap ditampilkan.

- **Memuat:** [Tangkapan layar katalog memuat](./modul09/screenshots/katalog-memuat.png)
- **Sebagian, cuaca gagal:** [Tangkapan layar katalog tetap tampil saat cuaca gagal](./modul09/screenshots/katalog-sebagian-cuaca-gagal.png)
- **Galat halaman (`error.tsx`):** [Tangkapan layar batas galat katalog](./modul09/screenshots/katalog-galat.png)

Tangkapan layar diambil dari UI lokal. Galat halaman dipicu sementara khusus untuk
mengambil bukti, lalu pemicu uji tersebut dihapus dari halaman.

## 4. Pengujian API

Pada pemeriksaan ini belum ditemukan `docs/openapi.yaml`, Route Handler di
`app/api/v1/`, konfigurasi Vitest, folder `tests/`, atau skrip `test:run` pada
`package.json`. Aksi formulir seperti `simpanBintang` adalah Server Action, bukan
endpoint REST. Oleh karena itu, belum ada kontrak OpenAPI atau hasil pengujian
endpoint yang dapat dicantumkan secara jujur. Manifest juga belum mencantumkan
Prisma, Vitest, `vite-tsconfig-paths`, `dotenv-cli`, atau Redocly.

| Endpoint/skenario | Status harapan | Hasil |
|---|---|---|
| Endpoint Modul 8 untuk katalog bintang | Belum dapat ditentukan: `docs/openapi.yaml` belum ada | Belum diuji |
| `GET /api/v1/cuaca`, layanan tersedia | Target modul: `200` | Belum diimplementasikan/diuji |
| `GET /api/v1/cuaca`, layanan gagal | Target modul: `503`, `application/problem+json` | Belum diimplementasikan/diuji |

Setelah OpenAPI dan endpoint tersedia, lengkapi tabel ini dengan **setiap endpoint
aktual**, skenario sukses dan gagal, status dari spesifikasi, serta hasil uji. Jangan
menganggap Server Action sebagai pengganti endpoint REST.

- **Vitest:** `[ISI: keluaran aktual npm run test:run setelah skrip dan uji tersedia]`
- **Lint OpenAPI:** `[ISI: keluaran aktual setelah docs/openapi.yaml tersedia]`
- **Koleksi Postman:** `[ISI: URL koleksi atau path berkas koleksi yang telah diuji]`
- **Uji mutasi, saat mutasi sengaja membuat uji gagal:**

  ```text
  [ISI: keluaran aktual uji yang gagal sesuai harapan]
  ```

- **Uji setelah kode dipulihkan:**

  ```text
  [ISI: keluaran aktual seluruh uji yang lulus]
  ```

Jalankan pengujian basis data hanya terhadap basis data uji yang terpisah apabila
proyek nanti memakai basis data. Proyek saat ini belum menggunakan
Prisma/PostgreSQL; jangan mengarang hasil pemeriksaan basis data.

## 5. Keputusan Teknis

1. **Batas server untuk layanan eksternal.** Pemanggilan Open-Meteo berada di modul
   server `lib/eksternal/cuaca.ts`, dilindungi `server-only`. Timeout dan validasi
   Zod mencegah permintaan menggantung dan data yang tidak sesuai dipakai.
2. **Cache data bersama saja.** Katalog publik dapat dipertimbangkan untuk Cache
   Components setelah sumber data dan perilaku mutasinya ditetapkan. Sesi pengguna
   dan cuaca terkini tidak boleh dimasukkan ke cache bersama.
3. **Pembatalan cache setelah mutasi.** Jika katalog memakai `cacheTag("bintang")`
   dan mutasi berjalan melalui Route Handler, gunakan
   `revalidateTag("bintang", "max")` setelah mutasi berhasil. Pilihan ini
   mengizinkan stale-while-revalidate; gunakan `{ expire: 0 }` hanya bila alur memang
   harus menunggu data baru. `updateTag` ditujukan untuk Server Action.
4. **Tiruan untuk pengujian.** `vi.stubGlobal("fetch", ...)` cocok untuk mengganti
   `fetch` pada uji layanan. `vi.mock(...)` mengganti modul, misalnya layanan cuaca
   saat menguji kontrak Route Handler. Dengan tiruan, uji tidak bergantung pada
   jaringan atau layanan pihak ketiga.

Cache Components dan pengujian API pada butir 2–4 belum diterapkan di branch ini;
butir tersebut adalah keputusan untuk tahap Modul 9 berikutnya, bukan klaim bahwa
fitur sudah tersedia.

## 6. Kendala dan Penyelesaian

- **Kendala terverifikasi:** dokumen awal tersimpan di
  `docs/praktikum/modul09/dokumen_teknis_modul_9.md`, bukan pada lokasi yang diminta.
  Isinya juga menyebut route, pengujian, cache, dan bukti yang belum ada di repositori.
- **Penyelesaian:** dokumen ditempatkan di `docs/praktikum/modul-09.md`; UI katalog,
  kerangka memuat, batas galat, kartu cuaca, dan pemanggil Open-Meteo ditambahkan.
  Cache Components, Route Handler API, OpenAPI, dan Vitest masih belum tersedia.
- **Kendala/penyelesaian selama implementasi praktikum:** server cuaca eksternal
  dapat gagal atau lambat; pemanggilan diberi batas waktu dan kartu cuaca gagal secara
  terpisah agar katalog tetap dapat digunakan. Route API dan pengujian otomatis
  belum dikerjakan, sehingga bukti untuk bagian tersebut masih perlu dilengkapi.

## 7. Catatan Pemanfaatan AI

- **Alat:** AI assistant menggunakan Copilot SDK di VS Code.
- **Prompt utama:** meminta bantuan memperbaiki Dokumen Teknis Modul 9 berdasarkan
  kerangka Bagian H dan ringkasan Modul 9, memeriksa fakta terhadap isi repositori,
  serta menandai bukti yang belum tersedia.
- **Bagian yang dibantu:** penataan dokumen, pencocokan detail proyek, dan
  pemisahan antara implementasi terverifikasi dan target praktikum.
- **Cara verifikasi:** memeriksa `package.json`, `next.config.ts`, `app/page.tsx`,
  `app/bintang/actions.ts`, `lib/data.ts`, `lib/sesi.ts`, `.env.example`, `.gitignore`,
  struktur berkas API/pengujian, remote Git, serta status branch. UI katalog
  diperiksa manual untuk kondisi normal, cuaca gagal, memuat, dan batas galat;
  tangkapan layarnya ditautkan pada Bagian 3. Lint OpenAPI, uji API, dan pengamatan
  cache belum dijalankan karena implementasi terkait belum tersedia. `npm run lint`,
  `npx next typegen`, dan `npx tsc --noEmit` lulus; lint masih melaporkan satu
  peringatan `<img>` yang sudah ada di `app/latihan-audit/page.tsx`.
