# Dokumen Teknis Modul 12 — Pengujian Otomatis

**Nama/NIM:** Dwi Setiawan / 105224015

**Repositori:** [Projek-Langit](https://github.com/dwis68811-prog/Projek-Langit)

**Branch pemeriksaan:** `main`

**Catatan ruang lingkup:** Dokumen ini melaporkan kondisi kode dan hasil pemeriksaan yang benar-benar dijalankan pada 29 Desember 2026. Beberapa luaran Modul 12 belum tersedia; bagian tersebut ditandai secara terbuka dan tidak dianggap lulus.

## 1. Strategi Pengujian

Fitur inti Web Langit adalah melihat katalog bintang, membuat kontribusi, serta membatasi perubahan dan penghapusan kontribusi menurut identitas dan peran pengguna.

| Fitur inti | Unit test | Integration test | End-to-end test | Skenario negatif |
|---|---|---|---|---|
| Melihat daftar dan detail katalog bintang | Belum ada unit test khusus untuk halaman async | Belum ada integration test; Route Handler diuji terisolasi dengan mock di `tests/api/bintang.test.ts` | Belum tersedia | ID detail yang tidak ada menghasilkan `404` pada uji handler |
| Membuat kontribusi bintang | Server Action dan API diuji terisolasi dengan sesi/layanan tiruan | Belum ada uji DAL dengan PostgreSQL uji | Belum tersedia | Tamu menerima `401`; body API dengan `pemilikId` tambahan ditolak `422`; Server Action tanpa sesi tidak memanggil DAL |
| Mengubah kontribusi bintang | Uji Route Handler dan DAL tiruan | Belum ada uji basis data nyata | Belum tersedia | `PENGGUNA` menerima `403`; `PENJUAL` yang bukan pemilik menerima `404` |
| Menghapus kontribusi bintang | Uji Server Action, API, dan filter kepemilikan DAL tiruan | Belum ada uji basis data nyata | Belum tersedia | Objek bukan milik pemanggil menghasilkan `404` di API; Server Action memberi pesan objek tidak ditemukan |
| Masuk dan mendaftar | Server Action autentikasi diuji dengan Better Auth tiruan | Belum ada uji integrasi autentikasi terhadap DB uji | Belum tersedia | Format kredensial tidak valid menghasilkan pesan netral dan tidak memanggil API autentikasi |

Unit test dipakai untuk aturan skema, izin, dan hasil Server Action yang dapat diperiksa tanpa layanan eksternal. Uji Route Handler menguji kontrak HTTP dan status secara lokal dengan dependensi mock. Uji DAL seharusnya menjadi integration test terhadap PostgreSQL terpisah, sedangkan alur halaman async dan browser nyata seharusnya diuji dengan Playwright. Dua lapisan terakhir belum dibuat pada repositori saat pemeriksaan ini, sehingga tidak ada hasil integrasi DB atau E2E yang dapat dilaporkan.

## 2. Konfigurasi dan Data Uji

### Vitest

Konfigurasi di `vitest.config.mts` saat ini menggunakan satu konfigurasi Vitest dengan `environment: "node"`, pola `tests/**/*.test.ts`, pemuatan environment melalui `loadEnv`, `fileParallelism: false`, dan `unstubGlobals: true`. Belum ada dua project terpisah bernama `unit` dan `integrasi`, dan belum ada skrip `test:unit`, `test:integrasi`, atau `test:cakupan` di `package.json`.

`fileParallelism: false` membuat berkas uji berjalan satu per satu. Ini sesuai dengan keadaan uji saat ini yang berbagi mock global dan membantu menghindari interferensi antarberkas; pengaturan itu bukan bukti adanya basis data integrasi.

### Data dan fixture

Uji API, Server Action, dan layanan menggunakan data sintetis dalam berkas uji (contohnya `pengguna-a`, `penjual-a`, dan `bintang-uji`). `tests/layanan/bintang-milik.test.ts` mengganti Prisma dengan mock, lalu memeriksa bahwa kondisi `where` menyertakan `pemilikId` dari sesi.

Pada pemeriksaan ini tidak ditemukan konfigurasi `.env.test`, penjaga yang memastikan `DATABASE_URL` mengarah ke basis data uji, fixture untuk mereset/seed PostgreSQL, maupun seed E2E. Karena itu uji yang tercatat di bawah tidak menulis ke basis data produk maupun basis data uji.

### Playwright

Belum ada `playwright.config.ts`, folder `e2e/`, setup project autentikasi, atau berkas `storageState`. Dengan demikian belum tersedia `webServer` berbasis build produksi, login browser, atau laporan HTML Playwright. Belum ada berkas kredensial browser yang perlu digunakan untuk uji ini.

## 3. Hasil Vitest

Perintah yang dijalankan:

```text
npm run test:run
```

Hasil aktual:

```text
Test Files  7 passed (7)
     Tests  30 passed (30)
```

Rincian berkas uji yang lulus:

| Berkas | Jumlah tes |
|---|---:|
| `tests/api/bintang.test.ts` | 11 |
| `tests/aksi/bintang-milik.test.ts` | 3 |
| `tests/eksternal/cuaca.test.ts` | 5 |
| `tests/keamanan/log-dan-idor.test.ts` | 3 |
| `tests/aksi/auth.test.ts` | 2 |
| `tests/api/cuaca.test.ts` | 2 |
| `tests/layanan/bintang-milik.test.ts` | 4 |

Contoh asersi negatif yang dijalankan mencakup `401` untuk pembuatan kontribusi tanpa sesi, `422` untuk field `pemilikId` yang disisipkan, `403` untuk peran `PENGGUNA` saat mengubah kontribusi, dan `404` untuk objek yang bukan milik pengguna. Uji DAL memastikan kueri update/delete memuat filter pemilik. Semua hasil tersebut berasal dari unit/handler test dengan mock, bukan koneksi ke PostgreSQL nyata.

**Uji mutasi kontrol:** Belum dilakukan perubahan sengaja pada kontrol lalu menjalankan ulang tes untuk membuktikan tes berubah merah. Karena itu persyaratan bukti mutation check belum terpenuhi.

Pemeriksaan tambahan:

- `npx tsc --noEmit`: lulus (kode keluar `0`).
- `npm run lint`: lulus tanpa error; ada satu warning `@next/next/no-img-element` pada `app/latihan-audit/page.tsx`.

## 4. Hasil Playwright

`npm run e2e` belum tersedia karena Playwright dan konfigurasi E2E belum ada di `package.json`/repositori. Tidak ada keluaran `npm run e2e` atau tangkapan layar laporan HTML untuk dilampirkan.

Berikut status yang sudah diuji pada Route Handler Vitest, dibedakan dari hasil E2E:

| Skenario | Permintaan/kondisi | Akun uji | Status diharapkan | Status aktual dari Vitest |
|---|---|---|---:|---:|
| Membuat kontribusi tanpa sesi | `POST /api/v1/bintang` | Tanpa sesi | `401` | `401` |
| Mass assignment pemilik | `POST /api/v1/bintang` dengan `pemilikId` tambahan | `PENGGUNA` | `422` | `422` |
| Peran tidak diizinkan mengubah | `PATCH /api/v1/bintang/{id}` | `PENGGUNA` | `403` | `403` |
| Mengubah kontribusi orang lain | `PATCH /api/v1/bintang/{id}` | `PENJUAL` bukan pemilik | `404` | `404` |
| Menghapus kontribusi orang lain | `DELETE /api/v1/bintang/{id}` | `PENGGUNA` bukan pemilik | `404` | `404` |

Tabel ini melaporkan tes handler terisolasi, bukan permintaan melalui browser atau server hidup. Pengalihan halaman tanpa login serta verifikasi isi respons melalui Playwright belum diuji.

## 5. Cakupan Kode dan Audit Dependensi

### Cakupan

Konfigurasi provider `@vitest/coverage-v8`, ambang cakupan, dan skrip `test:cakupan` belum ada. Laporan cakupan belum dihasilkan; persentase maupun baris yang belum tercakup tidak dapat dilaporkan secara jujur.

### Audit dependensi

Perintah yang dijalankan:

```text
npm audit --omit=dev --audit-level=high
```

Keluaran audit berakhir dengan **10 vulnerabilities: 2 moderate, 4 high, dan 4 critical**. Paket yang disebut laporan mencakup:

| Paket | Tingkat tertinggi yang dilaporkan | Catatan tindak lanjut dari audit |
|---|---|---|
| `next` | Critical | Versi terpasang 16.3.8 berada pada rentang terdampak yang dicantumkan npm; audit menawarkan `next@16.5.3` melalui `npm audit fix --force` |
| `cross-spawn` | Critical | Audit menyarankan `npm audit fix` |
| `tinypool` | Critical | Transitif dari Vitest; audit mengaitkan perbaikan dengan upgrade mayor Vitest |
| `effect` | High | Transitif dari Prisma config; audit menyarankan upgrade mayor Prisma |
| `mysql2` | High | Transitif pada pohon Prisma yang dilaporkan |
| `@vitest/mocker` | Moderate | Transitif dari Vitest |
| `semver` | Moderate | Berada di `sharp` |

Temuan high/critical **belum ditangani**. Saya tidak menjalankan `npm audit fix --force`, karena laporan menunjukkan perubahan mayor (Vitest/Prisma) dan perubahan Next di luar rentang versi yang sekarang dipakai; perubahan seperti itu perlu ditelaah dan diuji terpisah. Keluaran lengkap perintah audit beserta kode keluar disimpan di `docs/bukti/audit-modul-12.txt`.

### Dependabot

Berkas `.github/dependabot.yml` belum tersedia di repositori saat pemeriksaan. Pembaruan versi Dependabot dan security updates belum dikonfigurasi, sehingga tidak ada isi konfigurasi yang dapat dilaporkan.

## 6. Kendala dan Penyelesaian

1. Repositori masih menggunakan satu project Vitest dan tes layanan memakai Prisma mock. Belum ada PostgreSQL uji, `.env.test`, penjaga URL, fixture, atau seed. Integration test belum dijalankan.
2. Playwright belum menjadi dependensi dan belum ada tes browser. Uji tanpa login, peran salah, serta IDOR belum dibuktikan melalui E2E; yang tersedia adalah uji Route Handler terisolasi.
3. Coverage dan Dependabot belum dikonfigurasi. Laporan cakupan dan file bukti Dependabot belum tersedia.
4. `npm audit` melaporkan temuan high/critical. Upgrade yang ditawarkan dapat mencakup perubahan mayor; diperlukan pembaruan terencana, pengujian ulang, dan audit ulang.
5. Percobaan sinkronisasi GitHub pada sesi ini gagal karena nama host `github.com` tidak dapat di-resolve. Push dokumen perlu diverifikasi ulang ketika koneksi GitHub tersedia.

## 7. Catatan Pemanfaatan AI

- **Alat:** AI assistant berbasis Copilot SDK di VS Code.
- **Perintah utama:** Memeriksa konfigurasi dan hasil uji proyek, menyusun ringkasan strategi serta bukti sesuai kerangka Modul 12, dan membedakan hasil aktual dari pekerjaan yang belum dilakukan.
- **Bagian yang digunakan:** Penyusunan dan perapian dokumen teknis ini. Isi hasil uji dan audit merujuk keluaran perintah yang dijalankan, bukan hasil yang diasumsikan.
- **Cara verifikasi:** Jalankan ulang `npm run test:run`, `npx tsc --noEmit`, `npm run lint`, dan `npm audit --omit=dev --audit-level=high`. Uji perubahan merah ketika kontrol dirusak belum dilakukan dan harus dilaksanakan terpisah sebelum mengklaim checkpoint tersebut selesai.
