# Dokumen Teknis Modul 10 - Autentikasi dan Otorisasi

Nama/NIM   : Dwi Setiawan / [NIM belum dicantumkan]
Repositori : https://github.com/dwis68811-prog/Projek-Langit
Pustaka    : Sesi aplikasi saat ini menggunakan implementasi bawaan proyek (`crypto.randomUUID`, cookie `sesi`, dan penyimpanan in-memory). Better Auth belum terpasang.

## Urutan Modul

1. [Modul 1](../modul01/modul-01.md)
2. [Modul 2](../modul02/modul-02.md)
3. [Modul 3](../modul03/modul-03.md)
4. [Modul 4](../modul04/modul-04.md)
5. [Modul 5](../modul05/modul-05.md)
6. [Modul 6](../modul06/modul-06.md)
7. [Modul 7](../modul07/modul-07.md)
8. [Modul 8](../modul08/modul-08.md)
9. [Modul 9](../modul09/dokumen_teknis_modul_9.md)
10. Modul 10 - dokumen ini

## 1. Rancangan Autentikasi

- Metode masuk saat ini memakai Server Action `masuk()` dengan satu akun demo dari `DEMO_EMAIL` dan `DEMO_KATA_SANDI`.
- Sesi dibuat oleh [lib/sesi.ts](/D:/web-langit/lib/sesi.ts) dan disimpan sebagai UUID acak pada cookie `sesi`.
- Cookie memakai `httpOnly: true`, `sameSite: "lax"`, `secure: true` pada production, `path: "/"`, dan masa berlaku delapan jam.
- Sesi disimpan dalam `Map` pada `globalThis`, bukan tabel basis data. Data sesi hilang saat proses server atau deployment restart.
- Kata sandi demo belum diverifikasi memakai sistem hashing terpusat pada implementasi saat ini.
- Akun dengan peran ADMIN belum tersedia. Kolom `role` dan alur akun berbasis database belum diimplementasikan.
- Better Auth 1.x belum terpasang (`npm ls better-auth --depth=0` tidak menemukan paket). Karena itu tidak ada cookie `better-auth.session_token`, migrasi tabel session, atau uji role Better Auth.

Matriks akses target tetap perlu memakai prinsip deny by default dan least privilege. Penerapannya yang tersisa belum dapat dinyatakan sebagai implementasi Modul 10.

## 2. Matriks Akses

Status aktual `bintang/tambah` hanya memiliki dua keadaan:

| Izin/resource | Tamu | PENGGUNA/akun demo | ADMIN |
|---|---:|---:|---:|
| Melihat katalog publik `/katalog` | Ya | Ya | Belum ada implementasi role |
| Membuat atau mengubah bintang | 401/redirect melalui pemeriksaan sesi | Ya | Belum ada implementasi role |
| Mengelola item milik sendiri | Belum ada kepemilikan objek | Belum ada | Belum ada |
| Mengelola seluruh item | Tidak tersedia | Tidak tersedia | Belum ada |
| Melihat daftar pengguna | Tidak tersedia | Tidak tersedia | Belum ada |
| Mengubah role pengguna | Tidak tersedia | Tidak tersedia | Belum ada |

Tidak ada kolom pemilik pada model produk saat ini dan tidak ada matriks `resource:aksi` terpusat. Dengan demikian, status 401, 403, dan 404 belum dapat dibuktikan untuk seluruh skenario Modul 10.

## 3. Penegakan di Server

Pemeriksaan yang tersedia saat ini:

| Pintu masuk | Pemeriksaan aktual |
|---|---|
| Halaman `/bintang/tambah` | Cookie sesi diperiksa oleh [proxy.ts](/D:/web-langit/proxy.ts) dan `bacaSesi()` di Server Action |
| Server Action tambah bintang | [app/bintang/actions.ts](/D:/web-langit/app/bintang/actions.ts) memanggil `bacaSesi()` sebelum mutasi |
| Route Handler perubahan bintang | Cek sesi sudah tersedia pada mutasi POST/PATCH/DELETE |
| Route Handler GET publik | Tidak memerlukan sesi |

`proxy.ts` bersifat optimistik karena hanya memeriksa keberadaan cookie `sesi`. Cookie palsu atau status sesi yang tidak sah tidak boleh diperlakukan sebagai bukti identitas. Pemeriksaan otoritas sesungguhnya harus dilakukan melalui DAL dan mutasi server, seperti pada saran Modul 10 dan prinsip OWASP.

## 4. Bukti Uji Akses Tidak Sah

Status pengujian aktual:

| Skenario | Status harapan target | Status aktual |
|---|---:|---|
| Tanpa sesi menghapus/mengubah item | 401 | Belum tersedia skenario uji Modul 10 |
| PENGGUNA mengakses aksi ADMIN | 403 | Belum tersedia skenario uji Modul 10 |
| PENGGUNA mengakses objek milik pengguna lain | 404 | Belum tersedia skenario uji Modul 10 |
| ADMIN mengelola objek sesuai matriks | 200/204 | Belum tersedia skenario uji Modul 10 |
| Injeksi `role=ADMIN` saat pendaftaran | Role PENGGUNA atau permintaan ditolak | Belum tersedia alur pendaftaran/pustaka Better Auth |

Pemeriksaan bersangkutan belum dapat dinyatakan lulus sampai implementasi, data uji, dan uji Vitest Modul 10 tersedia.

Hasil uji proyek yang sudah diverifikasi:

```text
npm run test:run
Test Files  3 passed (3)
Tests       24 passed (24)
```

Verifikasi tipe dan lint yang sudah dijalankan:

```text
npx tsc --noEmit
Lulus

npm run lint
Lulus, dengan satu peringatan img pada app/latihan-audit/page.tsx
```

Belum ada keluaran uji regressi IDOR atau curl 401/403/200 Modul 10 karena implementasi Better Auth, role, kepemilikan objek, dan endpoint pengguna belum tersedia.

## 5. Keputusan Teknis

- Pemilihan pustaka untuk Modul 10 seharusnya Better Auth 1.x atau Auth.js v5, seperti yang diwajibkan materi. Repositori saat ini belum memilih salah satu pustaka secara lengkap.
- Untuk objek milik pengguna lain, jawaban aman sebaiknya 404 agar keberadaan objek tidak dikonfirmasi. 403 dipakai untuk pengguna yang dikenali tetapi perannya tidak memiliki izin.
- Proxy hanya boleh dipakai sebagai pengalihan optimistik. Sesi, peran, dan kepemilikan harus tetap diperiksa di DAL, Server Action, dan Route Handler.
- Daftar, sesi, dan mutasi sebaiknya dipindahkan ke basis data dengan cookie sesi yang dikelola pustaka, bukan penyimpanan in-memory.

## 6. Kendala dan Penyelesaian

- Kendala utama: paket Better Auth belum terpasang dan proyek belum memiliki `lib/auth.ts`, `lib/dal.ts`, `lib/otorisasi.ts`, atau tabel role/pemilik.
- Penyelesaian yang dibutuhkan: pasang Better Auth, generate skema, tambahkan role dengan `input: false`, buat matriks akses, tambahkan kepemilikan objek, lalu tambahkan uji Vitest 401/403/404/IDOR.
- `npm ls better-auth --depth=0` mengonfirmasi bahwa pustaka belum tersedia, sehingga dokumen tidak mengklaim integrasi yang belum ada.

## 7. Catatan Pemanfaatan AI

Alat: Copilot SDK in VS Code.

Bagian yang digunakan:

- Membaca status repository, [lib/sesi.ts](/D:/web-langit/lib/sesi.ts), [proxy.ts](/D:/web-langit/proxy.ts), [app/bintang/actions.ts](/D:/web-langit/app/bintang/actions.ts), package manifest, dan kerangka Modul 10.
- Memeriksa pemasangan Better Auth dan status Git melalui `npm ls better-auth --depth=0` serta `git status`.
- Menjalankan uji proyek, pemeriksaan tipe, dan lint.
- Menulis dokumen ringkas dalam urutan Modul 1 sampai 10 tanpa memalsukan bukti yang belum tersedia.
