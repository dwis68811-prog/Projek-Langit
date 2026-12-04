# Dokumen Teknis Modul 8 - RESTful API dengan Route Handlers

Nama/NIM: Dwi Setiawan / 105224015  
Repositori: `dwis68811-prog/105224015-prakweb-dwi-modul2`  
Branch: `praktikum/modul-08`

## 1. Daftar Endpoint

Produk menggunakan resource **Bintang** dan resource berelasinya **Pengamatan**.

| Metode | Path | Kebutuhan | Kode Status |
|---|---|---|---|
| GET | `/api/v1/bintang` | Menampilkan katalog bintang dengan paginasi/filter rasi | 200, 400 |
| POST | `/api/v1/bintang` | Menambahkan bintang baru | 201, 400, 409, 422 |
| GET | `/api/v1/bintang/{id}` | Melihat detail bintang | 200, 404 |
| PATCH | `/api/v1/bintang/{id}` | Memperbarui sebagian bintang | 200, 400, 404, 422 |
| DELETE | `/api/v1/bintang/{id}` | Menghapus entri yang tidak dilindungi | 204, 400, 404, 409 |
| GET | `/api/v1/bintang/{id}/pengamatan` | Menampilkan data pengamatan bintang | 200, 404 |

## 2. Implementasi Route Handler dan Validasi

Implementasi berada di `app/api/v1/bintang/` dengan data produk dari `lib/data.ts`. Helper Problem Details berada di `lib/api/problem.ts`.

Skema Zod 4 yang digunakan:
- `skemaBintangBaruApi`: validasi JSON POST.
- `skemaBintangUbahApi`: validasi JSON PATCH dan menolak objek kosong.
- `skemaKueriBintang`: validasi `halaman`, `batas` maksimum 50, dan `rasi`.
- `skemaId`: validasi slug ID pada parameter path.

Pemetaan status:
- 400: JSON rusak atau parameter kueri/path tidak valid.
- 404: bintang tidak ditemukan.
- 409: nama duplikat atau bintang awal yang dilindungi dihapus.
- 422: JSON valid tetapi tidak lolos Zod.
- 405: metode PUT tidak diekspor pada Route Handler.

## 3. Format Galat Problem Details

Contoh 400:
```http
HTTP/1.1 400 Bad Request
content-type: application/problem+json

{"type":"about:blank","title":"Bad Request","status":400,"detail":"Body harus JSON yang valid."}
```

Contoh 404:
```http
HTTP/1.1 404 Not Found
content-type: application/problem+json

{"type":"about:blank","title":"Not Found","status":404,"detail":"Bintang 99999 tidak ditemukan."}
```

Contoh 409:
```http
HTTP/1.1 409 Conflict
content-type: application/problem+json

{"type":"about:blank","title":"Conflict","status":409,"detail":"Bintang awal katalog tidak dapat dihapus."}
```

Contoh 422:
```http
HTTP/1.1 422 Unprocessable Entity
content-type: application/problem+json

{"type":"about:blank","title":"Unprocessable Content","status":422,"detail":"Kirim minimal satu field yang diubah.","errors":{}}
```

## 4. Spesifikasi OpenAPI

- Kontrak: [docs/api/openapi.yaml](../../api/openapi.yaml)
- Dokumentasi HTML: [docs/api/index.html](../../api/index.html)
- Konfigurasi: `redocly.yaml`
- Enam operasi Route Handler sudah tercantum pada kontrak.

Hasil lint:
```text
validating docs/api/openapi.yaml...
Woohoo! Your API description is valid.
```

Dokumentasi HTML berhasil dibangun dengan Redocly.

## 5. Hasil Pengujian Manual

Pengujian dilakukan terhadap server lokal `http://localhost:3000`.

| No | Permintaan | Harapan | Aktual | Hasil |
|---|---|---:|---:|---|
| 1 | GET `/api/v1/bintang?batas=2` | 200 | 200 | Lulus |
| 2 | GET `/api/v1/bintang?batas=500` | 400 | 400 | Lulus |
| 3 | POST bintang dengan JSON valid | 201 | 201 | Lulus |
| 4 | POST dengan JSON rusak | 400 | 400 | Lulus |
| 5 | POST dengan data Zod tidak valid | 422 | 422 | Lulus |
| 6 | GET `/api/v1/bintang/sirius` | 200 | 200 | Lulus |
| 7 | GET `/api/v1/bintang/99999` | 404 | 404 | Lulus |
| 8 | PATCH sirius dengan `{}` | 422 | 422 | Lulus |
| 9 | PATCH sirius dengan `tersedia:false` | 200 | 200 | Lulus |
| 10 | DELETE sirius, bintang awal dilindungi | 409 | 409 | Lulus |
| 11 | GET `/api/v1/bintang/sirius/pengamatan` | 200 | 200 | Lulus |
| 12 | PUT `/api/v1/bintang/sirius` | 405 | 405 | Lulus |
| 13 | DELETE bintang baru | 204 | 204 | Lulus |
| 14 | Ulangi DELETE bintang baru | 404 | 404 | Lulus |

Persentase lulus: **14/14 = 100%**.

Contoh POST valid menghasilkan header:
```http
HTTP/1.1 201 Created
location: /api/v1/bintang/altair-modul-8
content-type: application/json
```

Screenshot hasil GET dan dokumentasi OpenAPI:
- [api-get-bintang.png](api-get-bintang.png)
- [openapi-bintang.png](openapi-bintang.png)

## 6. Keputusan Teknis dan Kendala

- 400 dipilih untuk sintaks/parameter rusak; 422 untuk JSON sintaksis yang sah tetapi melanggar Zod.
- Data awal katalog dilindungi dengan 409 pada DELETE, sedangkan entri baru dapat dihapus.
- Paginasi dibatasi `batas <= 50` untuk mencegah beban basis data yang berlebihan.
- Pengujian payload di Windows menggunakan berkas JSON dan `--data-binary` karena kutipan PowerShell/curl dapat mengubah JSON.
- Pemeriksaan dasar juga dibersihkan: peringatan ESLint pada `<img>` di halaman latihan diperbaiki menjadi `next/image`.

## 7. Catatan Pemanfaatan AI

- AI digunakan untuk menyusun Route Handler, skema Zod, OpenAPI, dan dokumen teknis.
- Semua endpoint diuji langsung dengan `curl.exe`/curl dan status aktual dicatat.
- OpenAPI diperiksa dengan `npx @redocly/cli lint docs/api/openapi.yaml`.
- Tipe dan lint diperiksa dengan `npx tsc --noEmit` dan `npm run lint`.
