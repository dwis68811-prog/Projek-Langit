# Dokumen Teknis Modul 6 — PostgreSQL dan Prisma ORM

**Nama/NIM :** DWI SETIAWAN / 105224015  
**Repositori :** [Projek-Langit](https://github.com/dwis68811-prog/Projek-Langit) — berkas [`docs/praktikum/modul-06.md`](./modul-06.md)  

> **Status Dokumen:** Disusun berdasarkan pemeriksaan langsung terhadap repositori `Projek-Langit` (`web-langit`) dan lingkungan lokal pada 6 Desember 2026. Pada kondisi saat ini, [`package.json`](../../package.json) belum memasang paket Prisma ORM 7 (`prisma`, `@prisma/client`, `@prisma/adapter-pg`, `pg`, `tsx`), folder `prisma/` dan `lib/prisma.ts` belum dibuat, serta PostgreSQL 18 / Docker belum terpasang di mesin lokal. Data produk pada [`lib/data.ts`](../../lib/data.ts) masih memakai penyimpanan sementara di memori (`globalThis.bintangTiruan`). Karena itu, rancangan skema dan skenario uji disusun sesuai domain `web-langit` (`Bintang` dan `Pengamatan`), sedangkan bukti eksekusi basis data yang belum dapat dijalankan ditandai apa adanya tanpa hasil rekaan.

---

## 1. Rancangan Data

### 1.1. Diagram Dua Entitas, Relasi, Kunci, dan Constraint Unik

Rancangan model data relasional `web-langit` menghubungkan entitas induk **`Bintang`** (katalog bintang utama) dan entitas anak **`Pengamatan`** (catatan observasi pengguna pada halaman detail bintang) dalam relasi satu-ke-banyak (`1:N`):

```text
+----------------------------------------+          1 : N          +----------------------------------------+
|                Bintang                 |-------------------------|               Pengamatan               |
+----------------------------------------+                         +----------------------------------------+
| PK  id           : Int (@default)      |                         | PK  id          : Int (@default)       |
| UQ  slug         : String (@unique)    |                         |     pengamat    : String               |
| UQ  nama         : String (@unique)    |                         |     nilai       : Int                  |
|     namaIlmiah   : String              |                         |     lokasi      : String               |
|     rasi         : Rasi (enum)         |                         |     catatan     : String               |
|     bulanTerbaik : String              |                         |     dibuatPada  : DateTime (now())     |
|     ringkasan    : String              |                         | FK  bintangId   : Int                  |
|     tersedia     : Boolean (true)      |                         |     bintang     : Bintang (relasi)     |
|     gambar       : String? (null)      +-------------------------+----------------------------------------+
|     dibuatPada   : DateTime (now())    |                         | UQ  @@unique([bintangId, pengamat])    |
|     pengamatan   : Pengamatan[]        |                         | FK  ON DELETE RESTRICT                 |
+----------------------------------------+                         +----------------------------------------+
```

* **Primary Key:** `Bintang.id` dan `Pengamatan.id` bertipe `Int` dengan `@id @default(autoincrement())` (`SERIAL` di PostgreSQL).
* **Foreign Key:** `Pengamatan.bintangId` merujuk ke `Bintang.id` melalui `@relation(fields: [bintangId], references: [id], onDelete: Restrict)`.
* **Constraint Unik:**
  * `@unique` pada `Bintang.slug` (`Bintang_slug_key`) menjaga keunikan parameter rute `/bintang/[id]`.
  * `@unique` pada `Bintang.nama` (`Bintang_nama_key`) menegakkan keunikan nama bintang di tingkat basis data (melengkapi pemeriksaan semantik `namaBintangSudahAda` di [`lib/data.ts`](../../lib/data.ts)).
  * `@@unique([bintangId, pengamat])` pada `Pengamatan` (`Pengamatan_bintangId_pengamat_key`) mencegah satu nama pengamat mengirim catatan duplikat pada bintang yang sama.

### 1.2. Alasan Pemilihan Aturan `onDelete`

Relasi `Pengamatan` ke `Bintang` memilih aturan **`onDelete: Restrict`** (`ON DELETE RESTRICT` di PostgreSQL).

* **Alasan dari sudut pandang data produk `web-langit`:** Setiap entri `Bintang` di katalog dapat memiliki catatan pengamatan komunitas (`Pengamatan`) yang berisi lokasi dan waktu observasi bernilai historis. Dengan `Restrict`, PostgreSQL menolak penghapusan `Bintang` secara langsung bila masih terdapat baris `Pengamatan` yang merujuknya, sehingga riwayat observasi tidak ikut hilang secara diam-diam (*silent cascade*). Penghapusan `Bintang` beserta catatan pengamatannya hanya dilakukan secara eksplisit melalui transaksi atomik `prisma.$transaction([...])`.

---

## 2. Skema dan Migrasi

### 2.1. Rancangan `prisma/schema.prisma` (Belum Diterapkan di Repositori)

Berkas `prisma/schema.prisma` belum ada di repositori `web-langit`. Berikut rancangan skema Prisma 7 yang selaras dengan enum `RASI_PILIHAN` dan tipe masukan di [`lib/skema.ts`](../../lib/skema.ts):

```prisma
generator client {
  provider = "prisma-client"
  output   = "../generated/prisma"
}

datasource db {
  provider = "postgresql"
}

enum Rasi {
  ORION
  CANIS_MAJOR
  CARINA
  SCORPIUS
  LYRA
  URSA_MINOR
  TAURUS
  LAINNYA
}

model Bintang {
  id           Int          @id @default(autoincrement())
  slug         String       @unique
  nama         String       @unique
  namaIlmiah   String
  rasi         Rasi
  bulanTerbaik String
  ringkasan    String
  tersedia     Boolean      @default(true)
  gambar       String?
  dibuatPada   DateTime     @default(now())
  pengamatan   Pengamatan[]
}

model Pengamatan {
  id         Int      @id @default(autoincrement())
  pengamat   String
  nilai      Int
  lokasi     String
  catatan    String
  dibuatPada DateTime @default(now())
  bintangId  Int
  bintang    Bintang  @relation(fields: [bintangId], references: [id], onDelete: Restrict)

  @@unique([bintangId, pengamat])
}
```

### 2.2. Status Folder `prisma/migrations` dan `migration.sql`

* **Status saat pemeriksaan:** Folder `prisma/` dan `prisma/migrations/` **belum tersedia** di repositori produk karena paket `prisma@7` belum dipasang dan `npx prisma migrate dev --name init` belum dijalankan.
* Konfigurasi awal [`.env.example`](../../.env.example) saat ini baru berisi `DEMO_EMAIL=` dan `DEMO_KATA_SANDI=` (dari Modul 5), belum memuat template `DATABASE_URL`.

### 2.3. Status Tangkapan Layar `\d` Hasil `psql`

* **Status:** **Belum tersedia.** Perintah `docker` maupun `psql` belum terpasang pada lingkungan lokal saat pemeriksaan (`where.exe docker psql` tidak menemukan berkas eksekusi, dan direktori `C:\Program Files\PostgreSQL` maupun `C:\Program Files\Docker` tidak ditemukan), sehingga struktur tabel aktual di PostgreSQL belum dapat diinspeksi.

---

## 3. Seed dan Prisma Client

### 3.1. Status Keluaran `npx prisma db seed` Dua Kali

* **Status:** **Belum dapat dijalankan.** Berkas `prisma.config.ts`, `prisma/seed.ts`, dan basis data PostgreSQL 18 belum tersedia di repositori maupun lingkungan lokal, sehingga belum ada keluaran aktual `npx prisma db seed` untuk dicatat.
* Pada rancangan implementasinya, `prisma/seed.ts` menggunakan `prisma.bintang.upsert` (berdasarkan `slug`/`nama`) dan `prisma.pengamatan.upsert` (berdasarkan kunci unik komposit `bintangId_pengamat`) agar eksekusi berulang bersifat idempoten dan tidak memicu galat `P2002`.

### 3.2. Alasan `prisma/seed.ts` Tidak Mengimpor `lib/prisma.ts`

1. **`lib/prisma.ts` terikat batas `server-only` Next.js:** Sesuai arsitektur Prisma 7 + Next.js, `lib/prisma.ts` memakai `import "server-only";` agar *pool* koneksi dan instans `PrismaClient` tunggal (`globalThis`) tidak pernah terbawa ke bundel Client Component.
2. **`prisma/seed.ts` berjalan di luar runtime Next.js:** Perintah `npx prisma db seed` mengeksekusi skrip melalui `tsx` secara mandiri di Node.js tanpa bundler Next.js. Mengimpor `lib/prisma.ts` (atau modul lain bertanda `"server-only"`) dari skrip CLI di luar Next.js akan menimbulkan galat runtime dari paket `server-only`, dan Next.js tidak otomatis memuat `.env` untuk proses CLI tersebut. Oleh karena itu, `prisma/seed.ts` wajib mengimpor `"dotenv/config"` dan membuat instans `PrismaClient` + `PrismaPg` adapter sendiri lalu memanggil `prisma.$disconnect()` di `finally`.

---

## 4. Operasi CRUD

### 4.1. Pemetaan Operasi Saat Ini (`lib/data.ts`) vs Rancangan Prisma Client

Saat ini [`lib/data.ts`](../../lib/data.ts) masih mengoperasikan larik memori (`dataBintang` di `globalThis.bintangTiruan`). Tabel berikut memetakan kondisi saat ini dan target operasi Prisma Client untuk entitas `Bintang` dan `Pengamatan`:

| Entitas | Aksi / Halaman | Kondisi Aktual di Kode (`web-langit`) | Metode Prisma Client Target | Galat yang Ditangani |
| :--- | :--- | :--- | :--- | :--- |
| `Bintang` | Beranda / Katalog (`/`) | [`app/page.tsx`](../../app/page.tsx) membaca larik `dataBintang` langsung | `prisma.bintang.findMany({ select, orderBy })` | Membatasi kolom lewat `select` tanpa query *N+1* |
| `Bintang` | Detail (`/bintang/[id]`) | [`app/bintang/[id]/page.tsx`](../../app/bintang/[id]/page.tsx) mencari `dataBintang.find((b) => b.id === id)` | `prisma.bintang.findUnique({ where: { slug }, select: { ..., pengamatan } })` | Hasil `null` memanggil `notFound()` (HTTP `404`) |
| `Bintang` | `simpanBintang` ([`app/bintang/actions.ts`](../../app/bintang/actions.ts)) | Validasi sesi + `skemaBintang.safeParse` + `namaBintangSudahAda` + `tambahBintang(...)` | `prisma.bintang.create({ data })` | Zod field errors; `P2002` (unique `nama`/`slug`) → pesan pada kolom terkait |
| `Bintang` | Aksi ubah (`ubahBintang`) | Belum ada formulir/Server Action ubah di UI (di branch `main`) | `prisma.bintang.update({ where: { id }, data })` | `P2002` → pesan duplikasi kolom; `P2025` → `"Bintang tidak ditemukan atau sudah dihapus."` |
| `Bintang` | Aksi hapus (`hapusBintang`) | Belum ada aksi hapus di UI (di branch `main`) | `prisma.$transaction([pengamatan.deleteMany, bintang.delete])` | `P2025` bila baris tidak ditemukan; mencegah *orphan*/pelanggaran `RESTRICT` |
| `Pengamatan` | Aksi tambah (`tambahPengamatan`) | Formulir di `app/page.tsx` masih statis tanpa Server Action DB | `prisma.pengamatan.create({ data: { ...data, bintangId } })` | `P2002` (`bintangId_pengamat`) → pesan kolom pengamat; `P2003` → `"Bintang tidak ditemukan."` |
| `Pengamatan` | Aksi hapus (`hapusPengamatan`) | Belum diimplementasikan | `prisma.pengamatan.deleteMany({ where: { id, bintangId } })` | Membatasi penghapusan agar hanya menyasar `bintangId` yang sedang dibuka |

### 4.2. Status Tangkapan Layar Pesan `P2002` dan `P2025` di Formulir

* **Status:** **Belum tersedia.** Karena Prisma Client dan basis data PostgreSQL belum terpasang di proyek, pesan galat `P2002` dan `P2025` dari `Prisma.PrismaClientKnownRequestError` belum pernah dipicu di antarmuka formulir.
* Pada implementasi Modul 5 yang sudah berjalan di [`app/bintang/actions.ts`](../../app/bintang/actions.ts), penolakan duplikasi nama bintang baru ditangani di memori oleh `namaBintangSudahAda(hasil.data.nama)` dengan pesan kolom `"Nama bintang sudah dipakai entri lain"`.

---

## 5. Transaksi dan Rollback

### 5.1. Galat Saat Menghapus Tanpa Transaksi (`RESTRICT`)

* **Status Uji Aktual:** **Belum dijalankan** karena tabel PostgreSQL dan `prisma/schema.prisma` belum dibuat.
* **Mekanisme yang Dirancang:** Bila suatu `Bintang` masih memiliki baris anak pada tabel `Pengamatan` dengan constraint `Pengamatan_bintangId_fkey ... ON DELETE RESTRICT`, pemanggilan langsung `prisma.bintang.delete({ where: { id } })` tanpa terlebih dahulu menghapus anak akan ditolak oleh PostgreSQL dan Prisma melempar `PrismaClientKnownRequestError` (`P2003`).

### 5.2. Bukti Rollback Sebelum dan Sesudah Pengujian

* **Status Uji Aktual:** **Belum dijalankan.**
* **Rancangan Pengujian Atomik:** Penghapusan entri `Bintang` menggunakan bentuk transaksi larik:
  ```ts
  await prisma.$transaction([
    prisma.pengamatan.deleteMany({ where: { bintangId: id } }),
    prisma.bintang.delete({ where: { id } }),
  ]);
  ```
  Untuk membuktikan sifat atomik (*all-or-nothing*), perintah kedua diuji dengan ID non-eksisten (`id + 100000`) sehingga memicu `P2025`. PostgreSQL melakukan *rollback* atas `pengamatan.deleteMany`, sehingga kueri verifikasi `SELECT "bintangId", COUNT(*) FROM "Pengamatan" GROUP BY "bintangId";` sebelum dan sesudah eksekusi gagal tetap menunjukkan jumlah baris `Pengamatan` yang sama.

---

## 6. Skenario Uji

Berikut daftar 10 skenario uji (8 CRUD + 2 relasi) yang disiapkan untuk entitas `Bintang` dan `Pengamatan`. Seluruh skenario belum dapat dieksekusi terhadap PostgreSQL karena basis data dan Prisma 7 belum diimplementasikan di repositori:

| No | Skenario | Hasil yang Diharapkan | Hasil Aktual | Status |
| :---: | :--- | :--- | :--- | :---: |
| 1 | Tambah `Bintang` sah via formulir | Data tersimpan di PostgreSQL dan tampil pada `/` serta `/bintang/[id]` | Belum diuji (PostgreSQL & Prisma belum terpasang) | Belum Diuji |
| 2 | Tambah `Bintang` dengan `nama` ganda | Ditolak dengan pesan galat pada kolom `nama` (`P2002`) | Belum diuji terhadap DB (saat ini masih via larik memori Modul 5) | Belum Diuji |
| 3 | Tambah `Bintang` dengan `nama` kosong | Ditolak validasi Zod (`skemaBintang`), tanpa query `create` ke DB | Validasi Zod aktif di Modul 5; query Prisma DB belum tersedia | Belum Diuji |
| 4 | Ubah `ringkasan` pada `Bintang` | Perubahan tersimpan (`prisma.bintang.update`) dan tampil di halaman detail | Belum diuji (aksi update Prisma belum dibuat) | Belum Diuji |
| 5 | Ubah `Bintang` yang sudah dihapus | Menangkap `P2025` dan menampilkan pesan aman `"Bintang tidak ditemukan atau sudah dihapus."` | Belum diuji (aksi update Prisma belum dibuat) | Belum Diuji |
| 6 | Buka `/bintang/abc` | Memanggil `notFound()` dan merender `app/bintang/[id]/not-found.tsx` (HTTP `404`) | Terverifikasi pada Modul 4 (HTTP `404` terhadap data memori; belum dengan query Prisma) | Belum Diuji (DB) |
| 7 | Hapus `Bintang` beserta `Pengamatan`-nya | `$transaction` menghapus seluruh `Pengamatan` terkait lalu `Bintang`, kemudian redirect | Belum diuji (aksi transaksi belum dibuat) | Belum Diuji |
| 8 | Hapus `Bintang`, perintah kedua gagal (`P2025`) | Transaksi *rollback*; jumlah baris `Pengamatan` pada `Bintang` tersebut tidak berubah | Belum diuji (PostgreSQL belum tersedia) | Belum Diuji |
| 9 | Tambah `Pengamatan` dengan `nilai` di luar `1..5` (misal `6`) | Ditolak validasi Zod pada kolom `nilai` sebelum menyentuh DB | Belum diuji (skema & tabel `Pengamatan` belum dibuat) | Belum Diuji |
| 10 | Tambah `Pengamatan` kedua dengan `pengamat` sama pada `Bintang` sama | Ditolak constraint `@@unique([bintangId, pengamat])` (`P2002`) | Belum diuji (tabel `Pengamatan` belum dibuat) | Belum Diuji |

* **Persentase Kelulusan Uji DB Aktual:** `0%` (`0/10` skenario uji PostgreSQL + Prisma 7 berjalan; ambang lulus modul adalah $\lceil 0{,}9 \times 10 \rceil = 9$ skenario).

---

## 7. Kendala dan Penyelesaian

| No | Kendala | Penyebab | Penyelesaian / Rencana Tindak Lanjut |
| :-: | :--- | :--- | :--- |
| 1 | Belum ada dependensi Prisma 7 (`prisma`, `@prisma/client`, `@prisma/adapter-pg`, `pg`, `tsx`) maupun folder `prisma/` di repositori `web-langit`. | Repositori produk baru sampai pada tahap penyimpanan larik memori (`globalThis.bintangTiruan` dari Modul 5) dan belum dimigrasikan ke PostgreSQL. | Menyusun rancangan skema relasional `Bintang`–`Pengamatan` terlebih dahulu pada dokumen ini tanpa merekayasa bukti, kemudian memasang paket `@7`, membuat `prisma.config.ts`, `prisma/schema.prisma`, migrasi, dan `seed.ts`. |
| 2 | PostgreSQL 18 maupun Docker Desktop/Engine belum terpasang di mesin lokal. | Layanan basis data belum tersedia pada sistem operasi saat pemeriksaan (`where.exe docker psql` tidak menemukan biner). | Memasang PostgreSQL 18 lokal atau menjalankan container `postgres:18`, mengisi `DATABASE_URL` pada `.env` (dikecualikan di `.gitignore`), lalu menjalankan `npx prisma migrate dev --name init`, `npx prisma generate`, dan `npx prisma db seed` dua kali. |
| 3 | Tidak tersedia tangkapan layar `\d`, pesan `P2002`/`P2025`, galat `RESTRICT`, maupun bukti *rollback*. | Pengujian basis data tidak dapat dilakukan sebelum basis data dan Server Action Prisma tersedia. | Mencatat status tiap bukti secara jujur dan memperbarui Bagian 2–6 setelah seluruh langkah praktikum Bagian 1–5 Modul 6 dijalankan langsung. |

---

## 8. Catatan Pemanfaatan AI

* **Alat yang Digunakan:** Antigravity Coding Assistant.
* **Perintah Utama:** Memeriksa kondisi aktual repositori `web-langit` dan ketersediaan PostgreSQL/Docker lokal, menyesuaikan kerangka Bagian H Modul 6 dengan entitas produk (`Bintang` dan `Pengamatan`), serta menyusun [`docs/praktikum/modul-06.md`](./modul-06.md) secara jujur sesuai fakta proyek.
* **Bagian yang Digunakan:** Rancangan diagram `1:N` `Bintang`–`Pengamatan`, rancangan `prisma/schema.prisma` berbasis `lib/skema.ts`, pemetaan kondisi saat ini vs target operasi Prisma Client, penyusunan daftar 10 skenario uji, serta pencatatan kendala dan status bukti aktual.
* **Cara Verifikasi:**
  1. Memeriksa langsung [`package.json`](../../package.json), [`.env.example`](../../.env.example), [`lib/data.ts`](../../lib/data.ts), [`lib/skema.ts`](../../lib/skema.ts), dan [`app/bintang/actions.ts`](../../app/bintang/actions.ts) pada branch `main`.
  2. Memeriksa keberadaan PostgreSQL/Docker di mesin lokal melalui `where.exe docker psql`, `Test-Path "C:\Program Files\PostgreSQL"`, `Test-Path "C:\Program Files\Docker"`, dan `Get-Service *postgres*`.
  3. Memastikan tidak ada keluaran perintah, berkas migrasi, maupun hasil pengujian fiktif yang dicantumkan ke dalam dokumen teknis ini.
