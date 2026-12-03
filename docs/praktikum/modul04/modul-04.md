# Dokumen Teknis Modul 4: Next.js App Router

**Nama/NIM:** DWI SETIAWAN / 105224015  
**Repositori:** [105224015-prakweb-dwi-modul2](https://github.com/dwis68811-prog/105224015-prakweb-dwi-modul2) — folder `tugas3`  
**Versi Next.js:** 16.4.0  
**Cache Components:** Aktif (`cacheComponents: true`); Partial Prefetching juga aktif.

> **Status dokumen:** Dokumen ini mencatat kondisi proyek `tugas3` yang diperiksa pada 23 Oktober 2026. Implementasi yang ada masih mencakup halaman beranda dan katalog dari Modul 3. Fitur baru Modul 4 yang belum ada ditandai dengan jelas; hasil uji atau bukti yang belum dilakukan tidak diasumsikan.

## 1. Peta Rute

| URL | Berkas di `app/` | Jenis | Isi dan status |
|---|---|---|---|
| `/` | `app/page.tsx` | Statis | Beranda sistem pemantauan energi dan lingkungan kampus; menampilkan item terbaru dan formulir kontak. |
| `/katalog` | `app/katalog/page.tsx` | Statis | Katalog item dengan pencarian dan filter kategori. |
| `/_not-found` | Dihasilkan Next.js | Khusus | Halaman 404 bawaan; belum ada `app/not-found.tsx` khusus. |
| `/tentang` | Belum tersedia | Statis | Rute yang diminta Modul 4, belum diimplementasikan. |
| `/katalog/[id]` | Belum tersedia | Dinamis | Rute detail item yang diminta Modul 4, belum diimplementasikan. |

Keluaran bagian rute dari `npm run build`:

```text
Route (app)
┌ ○ /
├ ○ /_not-found
└ ○ /katalog

○  (Static)  prerendered as static content
```

Build berhasil mengompilasi dan menghasilkan rute di atas, tetapi proses build secara keseluruhan berakhir dengan galat pemeriksaan keamanan Next.js. Rincian hasilnya ada di bagian 5.

## 2. Layout, Template, dan Berkas Khusus

Pohon `app/` saat ini:

```text
app/
├── globals.css
├── layout.tsx
├── page.tsx
└── katalog/
    └── page.tsx
```

`app/layout.tsx` adalah root layout dan menggunakan `SiteHeader` serta `SiteFooter` untuk membungkus halaman. `app/katalog/layout.tsx`, `app/katalog/template.tsx`, `loading.tsx`, `error.tsx`, dan `not-found.tsx` belum tersedia. Karena itu, uji persistensi state antara layout dan template serta bukti tampilan loading/error belum dapat dicatat.

Secara teknis, layout dipertahankan ketika pengguna berpindah antarhalaman di bawah segmennya, sehingga state komponen klien di dalamnya dapat bertahan. Template dipasang ulang ketika segmen anak berubah, sehingga state komponen klien di dalam template kembali ke nilai awal. Pada produk ini, panel catatan di layout katalog cocok untuk catatan yang perlu bertahan saat membuka detail item; panel catatan di template cocok untuk catatan sementara yang perlu dikosongkan setiap kali halaman katalog/detail berganti.

**Bukti visual:** tangkapan layar perbandingan layout/template dan tampilan loading/error belum tersedia karena berkas dan rute uji Modul 4 belum dibuat.

## 3. Rute Dinamis dan Validasi `params`

Rute dinamis `/katalog/[id]` dan validasi `params` belum diimplementasikan. Aturan yang direncanakan berdasarkan spesifikasi modul adalah menerima hanya ID bilangan bulat positif tanpa nol di depan (`^[1-9]\d*$`), lalu memastikan ID tersebut ditemukan pada data sebelum menampilkan detail.

| URL | Hasil yang diharapkan setelah implementasi | Kondisi saat pemeriksaan | Kode status `curl` |
|---|---|---|---|
| `/katalog/1` | Detail item tampil | Rute detail belum tersedia; pengujian belum dilakukan | Belum diukur |
| `/katalog/abc` | Halaman item tidak ditemukan | Rute detail dan validasi belum tersedia; pengujian belum dilakukan | Belum diukur |
| `/katalog/999` | Halaman item tidak ditemukan | Rute detail belum tersedia; pengujian belum dilakukan | Belum diukur |
| `/tidak-ada` | Halaman tidak ditemukan | Halaman 404 khusus belum tersedia; pengujian belum dilakukan | Belum diukur |

Saat rute dibuat, `params` harus di-`await` karena bertipe `Promise<{ id: string }>`. Validasi format dilakukan sebelum konversi angka dan pencarian data; `notFound()` dipanggil jika format atau item tidak valid. Status HTTP aktual perlu diisi setelah memeriksa setiap URL menggunakan `curl.exe` di Windows.

## 4. Pembagian Server dan Client Components

Di App Router, komponen adalah Server Component secara bawaan kecuali diberi `"use client"` atau menjadi bagian dari modul yang diimpor oleh Client Component.

| Komponen/berkas | Jenis saat ini | Alasan teknis |
|---|---|---|
| `app/layout.tsx` (`RootLayout`) | Server | Menyediakan metadata dan kerangka halaman; tidak memakai state atau API browser. |
| `app/page.tsx` (`Beranda`) | Server | Merender konten beranda; tidak memakai hook atau event handler. |
| `app/katalog/page.tsx` (`HalamanKatalog`) | Server | Membaca `daftarItem` dan meneruskannya sebagai props ke `DaftarItem`. |
| `components/SiteHeader.tsx` | Server | Menampilkan navigasi statis; tidak memakai hook navigasi. |
| `components/SiteFooter.tsx` | Server | Konten footer statis tanpa interaksi. |
| `components/Bagian.tsx` | Server | Pembungkus presentasi tanpa state. |
| `components/DaftarItem.tsx` | Client | Memakai `useState` untuk pencarian/filter dan event `onChange`/`onClick`. |
| `components/ItemTerbaru.tsx` | Client | Memakai `useState`, `useEffect`, dan `fetch` untuk memuat data di browser. |
| `components/KartuItem.tsx` | Client pada penggunaan saat ini | Tidak memiliki `"use client"` sendiri, tetapi diimpor oleh `DaftarItem` dan `ItemTerbaru`, yang merupakan Client Components. |
| `components/TautanNav.tsx` | Belum tersedia | Komponen penanda navigasi aktif Modul 4 belum dibuat. |
| `components/KolomCatatan.tsx` | Belum tersedia | Komponen interaktif untuk uji state layout/template belum dibuat. |

`lib/data.ts` saat ini tidak mengimpor `server-only`. Uji impor modul data dari Client Component juga belum dilakukan. Pada Modul 4, `ItemTerbaru` direncanakan diubah menjadi Server Component yang membaca data langsung, dan `lib/data.ts` ditandai sebagai modul khusus server.

## 5. Verifikasi

Pemeriksaan dilakukan dari folder proyek `tugas3`.

| Perintah | Hasil |
|---|---|
| `npx tsc --noEmit` | Lulus, exit code 0. |
| `npm run lint` | Lulus, exit code 0. |
| `npm run build` | Tidak lulus penuh. Kompilasi, pemeriksaan TypeScript, dan pembuatan halaman statis selesai; proses kemudian berhenti dengan `SecurityFatalError` yang menyatakan Next.js 16.4.0 terpengaruh kerentanan keamanan. Exit code 1. |

Build menampilkan rekomendasi untuk memperbarui Next.js sebelum build produksi dapat dinyatakan lulus. Jalankan kembali build setelah versi dependensi diperbarui dan hasil pemeriksaan keamanan selesai.

## 6. Kendala dan Penyelesaian

| Kendala | Kondisi/penyelesaian |
|---|---|
| Fitur rute, layout/template, loading/error, dan pemisahan komponen Modul 4 belum ada pada proyek saat pemeriksaan. | Dokumen ini tidak menyatakan fitur atau bukti uji tersebut telah selesai. Implementasi dan pengujian terkait perlu dilakukan sebelum dokumen dikumpulkan sebagai laporan hasil praktikum. |
| `npm run build` berhenti setelah pembuatan rute karena pemeriksaan keamanan Next.js. | Build belum dapat dinyatakan berhasil. Perbarui Next.js ke rilis yang tidak lagi ditandai oleh pemeriksaan tersebut, lalu jalankan kembali `npx tsc --noEmit`, `npm run lint`, dan `npm run build`. |

## 7. Catatan Pemanfaatan AI

- **Alat:** Asisten AI.
- **Perintah utama:** Memeriksa instruksi Modul 4 dan kondisi proyek, lalu menyusun draf dokumen teknis yang mengikuti kerangka pada modul.
- **Bagian yang digunakan:** Pemetaan rute dan komponen yang sudah ada, status konfigurasi Next.js, hasil pemeriksaan tipe/lint/build, serta penandaan bagian Modul 4 yang belum diimplementasikan atau belum diuji.
- **Verifikasi:** Informasi proyek dicocokkan dengan berkas sumber dan keluaran `npx tsc --noEmit`, `npm run lint`, serta `npm run build`. AI tidak digunakan untuk mengarang hasil uji atau tangkapan layar.
