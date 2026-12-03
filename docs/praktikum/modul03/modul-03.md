# Dokumen Teknis Modul 3: TypeScript dan Komponen React

**Nama/NIM:** `<>Isi nama lengkap dan NIM<>`  
**Repositori:** `dwis68811-prog/105224015-prakweb-dwi-modul2` — folder `tugas3`

## 1. Tipe Data Produk

Definisi pada `lib/tipe.ts`:

```ts
export type Kategori = "energi" | "lingkungan" | "kampus";

export interface Item {
  id: number;
  judul: string;
  kategori: Kategori;
  deskripsi: string;
  tersedia: boolean;
  gambar?: string;
}
```

`Kategori` adalah union type agar kategori di `lib/data.ts`, filter, dan label kartu hanya dapat menggunakan tiga nilai yang didukung. `gambar` opsional karena item tetap dapat ditampilkan sebagai kartu teks tanpa berkas gambar. `Item` digunakan untuk mengetik data tiruan dan props daftar/kartu.

## 2. Struktur Komponen

Pohon komponen akhir:

```text
RootLayout (Server Component, app/layout.tsx)
├── SiteHeader
└── children
    ├── Beranda (Server Component, app/page.tsx)
    │   ├── Bagian: Cara Kerja
    │   ├── Bagian: Item Terbaru
    │   │   └── ItemTerbaru (Client Component, fetch/useEffect)
    │   │       └── KartuItem
    │   └── Bagian: Hubungi Kami
    └── HalamanKatalog (Server Component, app/katalog/page.tsx)
        └── Bagian: Daftar item
            └── DaftarItem (Client Component, useState/event)
                └── KartuItem
└── SiteFooter
```

`Beranda` dan `HalamanKatalog` adalah isi `children` untuk rute yang berbeda, bukan halaman yang tampil bersamaan.

`KartuItem` adalah komponen presentasi tanpa state. Saat digunakan dari `ItemTerbaru` atau `DaftarItem`, kartu ikut dalam batas Client Component tersebut. Halaman dan pembungkus `Bagian` tidak memakai hook, sehingga tetap menjadi Server Component.

| Komponen | Props dan tipe | Tempat digunakan |
|---|---|---|
| `SiteHeader` | `namaProduk: string`, `tautan: { href: string; label: string }[]` | `app/layout.tsx` |
| `SiteFooter` | `namaProduk: string` | `app/layout.tsx` |
| `Bagian` | `id: string`, `judul: string`, `children: ReactNode` | Halaman utama dan katalog |
| `KartuItem` | `item: Item` | `DaftarItem` dan `ItemTerbaru` |
| `DaftarItem` | `items: Item[]` | `app/katalog/page.tsx` |
| `ItemTerbaru` | Tidak ada | Bagian Item Terbaru di halaman utama |

## 3. State dan Interaksi

`DaftarItem` memiliki dua state: `kataKunci` untuk input pencarian dan `filter` untuk kategori aktif. Input adalah controlled input yang memperbarui `kataKunci` melalui `onChange`; tombol kategori memperbarui `filter` melalui `onClick`. Hasil dihitung dari props `items` dan kedua state pada setiap render, sehingga hasil tidak disimpan sebagai state duplikat. Tombol filter menggunakan `aria-pressed`, jumlah hasil memakai `aria-live="polite"`, dan kartu hasil menggunakan `item.id` sebagai key stabil.

`ItemTerbaru` memiliki state `items`, `status` (`memuat`, `berhasil`, atau `gagal`), dan pesan galat. Perubahan status menentukan apakah UI menampilkan pesan memuat, tiga kartu terbaru, atau pemberitahuan galat.

**Bukti React Developer Tools**

Komponen `DaftarItem` dipilih pada tab Components setelah kata kunci dan filter diubah. State `kataKunci` bernilai `kipli` dan state `filter` bernilai `energi`, sehingga terlihat bahwa interaksi memperbarui state dan menghasilkan nol item.

![React Developer Tools Components: DaftarItem dengan state pencarian dan filter](./Screenshot%202026-10-15%20215447.png)

## 4. Pengambilan Data

Data tiruan disimpan dalam `public/data/item.json` dan dimuat oleh `ItemTerbaru` melalui `fetch("/data/item.json")` di dalam `useEffect`. Respons non-2xx diperiksa menggunakan `response.ok`; respons gagal menghasilkan pesan galat yang terlihat dan dicatat di console. Cleanup effect mencegah state diperbarui setelah komponen dilepas. Karena data latihan tidak memiliki tanggal, `id` terbesar dianggap paling baru; data diurutkan berdasarkan `id` menurun dan tiga item terbaru ditampilkan.

| Kondisi | Hasil yang diharapkan | Cara verifikasi |
|---|---|---|
| Memuat | Teks “Memuat data...” | Aktifkan throttling Slow 4G di DevTools Network lalu muat ulang halaman utama |
| Berhasil | Tiga kartu terbaru tampil; permintaan JSON berstatus 200 | Periksa halaman utama dan panel Network |
| Gagal | Pemberitahuan “Data gagal dimuat” beserta penyebab/status HTTP | Ubah URL fetch sementara menjadi `/data/tidak-ada.json`, muat ulang, lalu kembalikan URL ke `/data/item.json` |

Panel Network menunjukkan permintaan `GET /data/item.json` berstatus `200 OK`; halaman utama menampilkan tiga kartu item terbaru.

![Panel Network dengan permintaan item.json berstatus 200 dan tiga kartu terbaru](./Screenshot%202026-10-15%20212925.png)

Saat throttling `Slow 4G` aktif, komponen menampilkan teks “Memuat data...” sebelum respons selesai diterima.

![Status memuat saat throttling Slow 4G aktif](./Screenshot%202026-10-15%20215620.png)

Ketika URL fetch sementara diarahkan ke `/data/tidak-ada.json`, halaman menampilkan pemberitahuan bahwa server mengembalikan HTTP 404. Setelah pengujian, URL fetch dikembalikan ke `/data/item.json`.

![Pemberitahuan kegagalan fetch dengan status HTTP 404](./Screenshot%202026-10-15%20215849.png)

## 5. Verifikasi

| Perintah/pengujian | Hasil |
|---|---|
| `npx tsc --noEmit` | Lulus, tanpa galat tipe |
| `npm run lint` | Lulus, tanpa temuan ESLint |
| `npm run build` | Lulus; halaman `/` dan `/katalog` berhasil dibuat |
| Buka `/katalog` | Enam item tampil; filter Energi menghasilkan dua item |
| Cari `zzz` | Jumlah hasil menjadi nol dan pesan “Tidak ada item yang sesuai.” tampil |
| Buka halaman utama | Permintaan JSON berhasil dan tiga item terbaru tampil |
| Uji respons 404 | Pemberitahuan galat tampil dengan status HTTP 404 |

### Alat, Kendala, dan Penyelesaian

| Alat/kendala | Penyelesaian |
|---|---|
| TypeScript mendeteksi nilai kategori yang tidak termasuk union | Gunakan hanya `energi`, `lingkungan`, atau `kampus` pada data |
| Fetch dapat menerima respons HTTP 404 tanpa reject | Periksa `response.ok` dan tampilkan pesan galat untuk respons non-2xx |
| Hasil pencarian/filter dapat kosong | Tampilkan jumlah hasil dan pesan “Tidak ada item yang sesuai.” |
| Build Next.js menolak waktu yang berubah saat prerender | Footer tidak membaca waktu runtime; isi footer dibuat statis |

### Catatan Pemanfaatan AI

AI digunakan untuk membaca instruksi PDF bagian E dan H, membantu melengkapi komponen, data, halaman katalog, pemuatan JSON, serta menyusun draf dokumen teknis ini. Hasil diperiksa menggunakan `npx tsc --noEmit`, `npm run lint`, `npm run build`, pemeriksaan endpoint JSON, dan pengujian interaksi pencarian/filter serta respons 404 di browser. Tangkapan layar bukti pengujian disertakan pada bagian State dan Interaksi serta Pengambilan Data.
