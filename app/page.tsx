import Link from "next/link";
import { dataBintang, dataFenomena, dataJadwalBulan } from "@/lib/data";

export const dynamic = "force-dynamic";

const inputClass =
  "rounded-lg border border-slate-700 bg-slate-900/80 px-4 py-2.5 text-slate-100 placeholder-slate-500 " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400";

export default function BerandaWebLangit() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-amber-400 selection:text-slate-950">
      {/* Skip Link untuk Aksesibilitas Keyboard */}
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-amber-400 focus:px-4 focus:py-2 focus:font-bold focus:text-slate-950 focus:shadow-lg"
      >
        Lewati ke konten utama
      </a>

      {/* Header & Navigasi Utama */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
        <nav
          aria-label="Navigasi utama"
          className="mx-auto flex max-w-6xl flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
        >
          <Link
            href="/"
            className="flex items-center gap-2 text-xl font-bold tracking-tight text-white hover:text-amber-400 transition-colors"
          >
            <span className="text-amber-400 text-2xl" aria-hidden="true">✦</span>
            <span>Web Langit</span>
            <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
              Observasi Astronomi
            </span>
          </Link>

          <ul className="flex flex-wrap items-center gap-4 text-xs font-medium sm:gap-6">
            <li>
              <a
                href="#katalog-bintang"
                className="text-slate-300 hover:text-amber-400 transition-colors"
              >
                Katalog Bintang
              </a>
            </li>
            <li>
              <a
                href="#fenomena-langit"
                className="text-slate-300 hover:text-amber-400 transition-colors"
              >
                Fenomena Langit
              </a>
            </li>
            <li>
              <a
                href="#jadwal-langit"
                className="text-slate-300 hover:text-amber-400 transition-colors"
              >
                Waktu & Jadwal Muncul
              </a>
            </li>
            <li>
              <Link
                href="/bintang/tambah"
                className="rounded-full border border-amber-500/40 bg-amber-500/10 px-3.5 py-1.5 text-amber-300 hover:bg-amber-500/20 transition-colors"
              >
                + Tambah Bintang
              </Link>
            </li>
            <li>
              <Link
                href="/masuk"
                className="text-slate-300 hover:text-amber-400 transition-colors"
              >
                Masuk
              </Link>
            </li>
          </ul>
        </nav>
      </header>

      <main id="konten-utama" className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* HERO SECTION: Menjelajahi Langit Malam */}
        <section aria-labelledby="judul-hero" className="relative py-12 sm:py-20">
          <div className="max-w-3xl">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-400">
              <span className="h-px w-6 bg-amber-400" aria-hidden="true"></span>
              Panduan Observasi Langit Malam Indonesia
            </p>
            <h1
              id="judul-hero"
              className="mt-4 font-serif text-4xl sm:text-6xl font-normal tracking-tight text-white leading-tight"
            >
              Kenali <span className="italic text-amber-400 font-serif">Bintang</span>, Fenomena Langit, & Waktu Pengamatannya.
            </h1>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-slate-300">
              Jelajahi keajaiban angkasa: cari tahu nama dan karakteristik bintang paling terang,
              pelajari jadwal hujan meteor dan gerhana, serta ketahui kapan dan ke arah mana Anda harus memandang langit malam dari Bumi.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#katalog-bintang"
                className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-6 py-3 text-sm font-bold text-slate-950 hover:bg-amber-400 transition-transform hover:-translate-y-0.5"
              >
                Jelajahi Bintang &rarr;
              </a>
              <a
                href="#jadwal-langit"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-medium text-slate-200 hover:border-slate-600 hover:text-white"
              >
                ⏱ Cek Waktu Muncul Bintang
              </a>
            </div>
          </div>

          {/* Quick Info Grid */}
          <div className="mt-14 grid grid-cols-2 gap-4 border-t border-slate-800/80 pt-8 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">
              <div className="text-2xl font-serif font-bold text-amber-400">8+</div>
              <div className="mt-1 text-xs text-slate-400 font-medium">Bintang Terang Terdaftar</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">
              <div className="text-2xl font-serif font-bold text-sky-400">5</div>
              <div className="mt-1 text-xs text-slate-400 font-medium">Fenomena Kosmik Utama</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">
              <div className="text-2xl font-serif font-bold text-emerald-400">12 Bulan</div>
              <div className="mt-1 text-xs text-slate-400 font-medium">Kalender Langit Indonesia</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">
              <div className="text-2xl font-serif font-bold text-purple-400">Mata Telanjang</div>
              <div className="mt-1 text-xs text-slate-400 font-medium">Mudah Diamati dari Rumah</div>
            </div>
          </div>
        </section>

        {/* BAGIAN 1: KATALOG BINTANG & DYNAMIC ROUTING */}
        <section
          id="katalog-bintang"
          aria-labelledby="judul-katalog"
          className="mt-16 scroll-mt-24 border-t border-slate-800/80 pt-16"
        >
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Katalog Langit Malam
              </p>
              <h2 id="judul-katalog" className="mt-1 font-serif text-3xl sm:text-4xl font-normal text-white">
                Bintang Apa Saja di Langit?
              </h2>
            </div>
            <div className="flex flex-col items-start sm:items-end gap-2">
              <p className="max-w-md text-xs sm:text-sm text-slate-400 sm:text-right">
                Klik pada salah satu bintang untuk masuk ke halaman detail dinamis (Dynamic Routing{" "}
                <code className="text-amber-300 font-mono">/bintang/[id]</code>) guna melihat waktu visibilitas dan cara menemukannya.
              </p>
              <Link
                href="/bintang/tambah"
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors"
              >
                + Tambah Bintang Baru
              </Link>
            </div>
          </div>

          {/* Grid Kartu Bintang */}
          <ul className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {dataBintang.map((b) => (
              <li key={b.id}>
                <article className="flex h-full flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-6 shadow-md transition-all duration-200 hover:border-amber-500/50 hover:bg-slate-900 hover:-translate-y-1">
                  <div>
                    <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
                      <span className="text-[11px] font-semibold text-amber-400 uppercase tracking-wide">
                        {b.rasi.split(" ")[0]}
                      </span>
                      <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300 font-mono">
                        Mag: {b.magnitudo}
                      </span>
                    </div>

                    <h3 className="mt-4 font-serif text-xl font-normal text-white">
                      {b.nama}
                    </h3>
                    <p className="text-xs font-mono text-slate-400 italic">
                      {b.namaIlmiah}
                    </p>

                    <p className="mt-3 text-xs leading-relaxed text-slate-300 line-clamp-3">
                      {b.ringkasan}
                    </p>

                    {/* Badge Waktu Singkat */}
                    <div className="mt-4 rounded-lg border border-slate-800 bg-slate-950/60 p-2.5 text-[11px]">
                      <div className="font-semibold text-amber-300/90">Waktu Terlihat:</div>
                      <div className="text-slate-400">{b.waktuPengamatan.bulanTerbaik}</div>
                      <div className="text-slate-500 text-[10px] mt-0.5">{b.waktuPengamatan.jamPuncak}</div>
                    </div>
                  </div>

                  {/* Tautan Dynamic Routing */}
                  <Link
                    href={`/bintang/${b.id}`}
                    className="mt-5 inline-flex items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 py-2 px-3 text-xs font-semibold text-amber-300 hover:bg-amber-500 hover:text-slate-950 transition-colors"
                  >
                    Detail & Waktu Muncul &rarr;
                  </Link>
                </article>
              </li>
            ))}
          </ul>
        </section>

        {/* BAGIAN 2: TENTANG FENOMENA LANGIT */}
        <section
          id="fenomena-langit"
          aria-labelledby="judul-fenomena"
          className="mt-20 scroll-mt-24 border-t border-slate-800/80 pt-16"
        >
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-sky-400">
                Atraksi Kosmis Spektakuler
              </p>
              <h2 id="judul-fenomena" className="mt-1 font-serif text-3xl sm:text-4xl font-normal text-white">
                Fenomena Langit yang Wajib Diamati
              </h2>
            </div>
            <p className="max-w-md text-xs sm:text-sm text-slate-400">
              Pelajari mekanisme terjadinya hujan meteor, gerhana, supermoon, hingga konjungsi planet besar di langit Indonesia.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {dataFenomena.map((f) => (
              <article
                key={f.id}
                className="flex flex-col justify-between rounded-xl border border-slate-800 bg-gradient-to-b from-slate-900/80 to-slate-950 p-6 shadow-md transition-all hover:border-sky-500/50"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
                    <span className="rounded-full bg-sky-500/10 border border-sky-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
                      {f.kategori}
                    </span>
                    <span className="text-[11px] text-amber-400 font-medium">
                      {f.alatObservasi}
                    </span>
                  </div>

                  <h3 className="mt-4 font-serif text-xl font-normal text-white">
                    {f.nama}
                  </h3>

                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {f.ringkasan}
                  </p>

                  <div className="mt-4 space-y-1.5 rounded-lg border border-slate-800/80 bg-slate-900/40 p-3 text-xs">
                    <div className="text-slate-400">
                      <strong className="text-white">Puncak:</strong> {f.tanggalPuncak}
                    </div>
                    <div className="text-slate-400">
                      <strong className="text-white">Arah:</strong> {f.arahPandang}
                    </div>
                  </div>
                </div>

                <Link
                  href={`/fenomena/${f.id}`}
                  className="mt-5 inline-flex items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 py-2 px-3 text-xs font-semibold text-sky-300 hover:bg-sky-500 hover:text-slate-950 transition-colors"
                >
                  Panduan Pengamatan Fenomena &rarr;
                </Link>
              </article>
            ))}
          </div>
        </section>

        {/* BAGIAN 3: WAKTU KAPAN ADA BINTANG INI ITU (JADWAL & KALENDER VISIBILITAS) */}
        <section
          id="jadwal-langit"
          aria-labelledby="judul-jadwal"
          className="mt-20 scroll-mt-24 border-t border-slate-800/80 pt-16"
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Waktu Kapan Bintang Muncul
            </p>
            <h2 id="judul-jadwal" className="mt-1 font-serif text-3xl sm:text-4xl font-normal text-white">
              Kalender Pengamatan Langit Indonesia (Bulan demi Bulan)
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              Karena Bumi berevolusi mengelilingi Matahari, langit malam berganti dari bulan ke bulan.
              Gunakan kalender waktu ini untuk mengetahui kapan bintang dan fenomena favorit Anda tampak paling prima.
            </p>
          </div>

          {/* Tabel / Grid Jadwal Pengamatan */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {dataJadwalBulan.map((j) => (
              <div
                key={j.bulan}
                className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 hover:border-emerald-500/40 transition-colors"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h3 className="font-serif text-lg font-bold text-emerald-300">
                    {j.bulan}
                  </h3>
                  <span className="text-[10px] rounded bg-slate-800 px-2 py-0.5 text-slate-400">
                    {j.musim}
                  </span>
                </div>

                <div className="mt-4">
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                    Bintang yang Sedang Tampak:
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {j.bintangDominan.map((bintangNama) => (
                      <span
                        key={bintangNama}
                        className="rounded-full border border-amber-400/20 bg-amber-400/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-300"
                      >
                        {bintangNama}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4">
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                    Fenomena / Asterisma Utama:
                  </div>
                  <p className="mt-1 text-xs text-slate-200">
                    {j.fenomenaUtama}
                  </p>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-800/80 text-xs text-slate-400">
                  <span className="text-emerald-400 font-semibold">Arah & Waktu:</span> {j.fokusArah}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* BAGIAN 4: FORMULIR LAPORAN PENGAMATAN (MEMENUHI KEBUTUHAN PRAKTIKUM & FORM SEMANTIK) */}
        <section
          id="lapor-pengamatan"
          aria-labelledby="judul-lapor"
          className="mt-20 scroll-mt-24 border-t border-slate-800/80 pt-16"
        >
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Jurnal Astronomi Amatir
            </p>
            <h2 id="judul-lapor" className="mt-1 font-serif text-3xl font-normal text-white">
              Catat Hasil Pengamatan Langit Anda
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Apakah Anda baru saja melihat bintang Sirius, rasi Orion, atau meteor? Kirimkan catatan pengamatan Anda kepada komunitas.
            </p>

            <form className="mt-6 grid gap-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="nama-pengamat" className="text-xs font-semibold text-slate-300">
                  Nama Pengamat
                </label>
                <input
                  id="nama-pengamat"
                  name="nama"
                  type="text"
                  required
                  placeholder="Contoh: Dwi Setiawan"
                  autoComplete="name"
                  className={inputClass}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="email-pengamat" className="text-xs font-semibold text-slate-300">
                  Alamat Surel (Email)
                </label>
                <input
                  id="email-pengamat"
                  name="email"
                  type="email"
                  required
                  placeholder="nama@email.com"
                  autoComplete="email"
                  aria-describedby="email-ket"
                  className={inputClass}
                />
                <p id="email-ket" className="text-[11px] text-slate-500">
                  Surel aktif untuk konfirmasi jurnal observasi.
                </p>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="lokasi" className="text-xs font-semibold text-slate-300">
                  Kota / Lokasi Pengamatan
                </label>
                <input
                  id="lokasi"
                  name="lokasi"
                  type="text"
                  required
                  placeholder="Contoh: Bandung, Jawa Barat (Ketinggian 700 mdpl)"
                  className={inputClass}
                />
              </div>

              <fieldset className="flex flex-col gap-1">
                <legend className="text-xs font-semibold text-slate-300">
                  Objek yang Berhasil Diamati
                </legend>
                <div className="mt-1 flex flex-wrap gap-4 text-xs text-slate-300">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="objek" value="bintang" defaultChecked /> Bintang Terang
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="objek" value="hujan-meteor" /> Hujan Meteor
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="objek" value="planet-bulan" /> Bulan / Planet
                  </label>
                </div>
              </fieldset>

              <div className="flex flex-col gap-1">
                <label htmlFor="catatan" className="text-xs font-semibold text-slate-300">
                  Catatan Kondisi Langit & Pengamatan
                </label>
                <textarea
                  id="catatan"
                  name="catatan"
                  rows={4}
                  placeholder="Tuliskan kejernihan langit, arah pandang, dan waktu saat Anda melihatnya..."
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                className="mt-2 rounded-lg bg-amber-500 px-6 py-3 text-xs font-bold uppercase tracking-wider text-slate-950 hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 transition-colors"
              >
                Kirim Catatan Observasi
              </button>
            </form>
          </div>
        </section>
      </main>

      {/* Footer Semantik */}
      <footer className="mt-20 border-t border-slate-800/80 bg-slate-950 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
          <div>
            <div className="flex items-center justify-center sm:justify-start gap-2 text-sm font-bold text-white">
              <span className="text-amber-400">✦</span> Web Langit
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Media edukasi astronomi untuk mengenal bintang, fenomena langit, dan kalender waktu pengamatan.
            </p>
          </div>
          <p className="text-xs text-slate-500">
            &copy; 2026 Web Langit &bull; Praktikum Pemrograman Web
          </p>
        </div>
      </footer>
    </div>
  );
}
