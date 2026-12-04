import type { MasukanBintang } from "./skema";

export interface Bintang {
  id: string;
  nama: string;
  namaIlmiah: string;
  rasi: string;
  magnitudo: number;
  jarakTahunCahaya: string;
  warna: string;
  tipe: string;
  suhu: string;
  waktuPengamatan: {
    bulanTerbaik: string;
    jamPuncak: string;
    arahLangit: string;
    musim: string;
    faseVisibilitas: string;
  };
  ringkasan: string;
  penjelasanLengkap: string;
  caraMenemukan: string;
  faktaMenarik: string;
  tersedia: boolean;
}

export interface FenomenaLangit {
  id: string;
  nama: string;
  kategori: "Hujan Meteor" | "Gerhana" | "Supermoon" | "Konjungsi Planet" | "Oposisi Planet";
  tanggalPuncak: string;
  periodeAktif: string;
  arahPandang: string;
  alatObservasi: "Mata Telanjang" | "Binokular / Teleskop" | "Mata Telanjang & Teleskop";
  ringkasan: string;
  penjelasan: string;
  tipsMelihat: string[];
}

export interface JadwalBulan {
  bulan: string;
  musim: string;
  bintangDominan: string[];
  fenomenaUtama: string;
  fokusArah: string;
  catatanObservasi: string;
}

const dataBintangAwal: Bintang[] = [
  {
    id: "sirius",
    nama: "Sirius (Bintang Anjing)",
    namaIlmiah: "Alpha Canis Majoris",
    rasi: "Canis Major (Anjing Besar)",
    magnitudo: -1.46,
    jarakTahunCahaya: "8.6 tahun cahaya",
    warna: "Putih Kebiruan",
    tipe: "Bintang Deret Utama (Sistem Ganda Sirius A & B)",
    suhu: "9.940 Kelvin",
    waktuPengamatan: {
      bulanTerbaik: "Desember hingga April",
      jamPuncak: "20.00 – 01.30 WIB",
      arahLangit: "Tenggara menanjak ke Zenit lalu condong ke Barat Daya",
      musim: "Langit Malam Musim Hujan / Awal Tahun",
      faseVisibilitas: "Sangat Terang & Mudah Ditemukan",
    },
    ringkasan:
      "Bintang paling terang di seluruh langit malam Bumi, memancarkan kilau putih kebiruan yang sangat intens.",
    penjelasanLengkap:
      "Sirius adalah bintang paling terang di langit malam dilihat dari Bumi dengan magnitudo tampak -1,46, hampir dua kali lebih terang dari Canopus. Sirius tampak begitu terang bukan hanya karena luminositas intrisiknya, melainkan juga karena posisinya yang sangat dekat dengan tata surya kita (hanya 8,6 tahun cahaya). Sirius sebenarnya merupakan sistem bintang ganda yang terdiri atas bintang deret utama tipe A (Sirius A) dan bintang kerdil putih (Sirius B).",
    caraMenemukan:
      "Tarik garis lurus imajiner melalui tiga bintang sabuk Orion (Alnitak, Alnilam, Mintaka) ke arah bawah (tenggara). Bintang super terang pertama yang Anda temukan adalah Sirius.",
    faktaMenarik:
      "Bagi bangsa Mesir Kuno, kemunculan heliakal Sirius di ufuk fajar menandai peristiwa meluapnya sungai Nil yang sangat dinanti untuk kesuburan pertanian.",
    tersedia: true,
  },
  {
    id: "betelgeuse",
    nama: "Betelgeuse",
    namaIlmiah: "Alpha Orionis",
    rasi: "Orion (Pemburu)",
    magnitudo: 0.5,
    jarakTahunCahaya: "642.5 tahun cahaya",
    warna: "Oranye Kemerahan",
    tipe: "Superraksasa Merah (Red Supergiant)",
    suhu: "3.500 Kelvin",
    waktuPengamatan: {
      bulanTerbaik: "November hingga Mei",
      jamPuncak: "21.00 – 02.00 WIB",
      arahLangit: "Timur menanjak ke arah Barat Laut",
      musim: "Paling prima saat pertengahan tahun astronomi (Januari-Februari)",
      faseVisibilitas: "Tampak jelas dengan mata telanjang di bahu kiri Orion",
    },
    ringkasan:
      "Bintang superraksasa merah raksasa di rasi Orion yang berada pada fase akhir evolusi bintang dan diprediksi akan meledak menjadi supernova.",
    penjelasanLengkap:
      "Betelgeuse adalah salah satu bintang terbesar yang dapat dilihat dengan mata telanjang. Jika diletakkan di pusat Tata Surya kita menggantikan Matahari, permukaannya akan menelan orbit Merkurius, Venus, Bumi, Mars, hingga mencapai orbit Jupiter. Bintang ini berdenyut secara semiregular sehingga kecerahannya berfluktuasi dari waktu ke waktu.",
    caraMenemukan:
      "Cari rasi Orion yang menyerupai pemburu gagah. Betelgeuse berada di bahu kiri Orion dan mudah dikenali dari warnanya yang kemerahan hangat berkilau kontras dibanding bintang di sekitarnya.",
    faktaMenarik:
      "Bintang ini berada di ambang akhir kehidupannya. Suatu saat dalam kurun 100.000 tahun mendatang, Betelgeuse akan meledak sebagai Supernova tipe II yang akan terlihat bahkan di siang bolong dari Bumi selama berminggu-minggu.",
    tersedia: true,
  },
  {
    id: "canopus",
    nama: "Canopus",
    namaIlmiah: "Alpha Carinae",
    rasi: "Carina (Lunas Kapal)",
    magnitudo: -0.74,
    jarakTahunCahaya: "310 tahun cahaya",
    warna: "Putih Kekuningan",
    tipe: "Bintang Raksasa Terang / Superraksasa (Tipe F)",
    suhu: "7.400 Kelvin",
    waktuPengamatan: {
      bulanTerbaik: "Desember hingga April",
      jamPuncak: "21.00 – 01.00 WIB",
      arahLangit: "Langit Selatan Rendah (Belahan Bumi Selatan)",
      musim: "Sangat dominan di langit malam wilayah Indonesia",
      faseVisibilitas: "Bintang terterang kedua setelah Sirius",
    },
    ringkasan:
      "Bintang kedua tercerah di langit malam, menjadi pemandu navigasi utama wahana antariksa modern.",
    penjelasanLengkap:
      "Canopus adalah raksasa putih-kuning dengan magnitudo -0,74. Karena lokasinya di belahan langit selatan, Canopus sangat mudah diamati dari seluruh penjuru Indonesia sepanjang malam di awal tahun. Bintang ini memiliki luminositas lebih dari 10.000 kali Matahari kita.",
    caraMenemukan:
      "Lihat ke arah selatan dari bintang Sirius. Canopus berada sekitar 36 derajat ke arah selatan dari Sirius dan menjadi objek paling mencolok di langit selatan.",
    faktaMenarik:
      "Banyak wahana antariksa milik NASA dan badan antariksa dunia menggunakan kamera 'Canopus star tracker' untuk mengunci orientasi navigasi di luar angkasa.",
    tersedia: true,
  },
  {
    id: "rigel",
    nama: "Rigel",
    namaIlmiah: "Beta Orionis",
    rasi: "Orion (Pemburu)",
    magnitudo: 0.13,
    jarakTahunCahaya: "860 tahun cahaya",
    warna: "Biru Putih Cemerlang",
    tipe: "Superraksasa Biru (Blue Supergiant)",
    suhu: "12.100 Kelvin",
    waktuPengamatan: {
      bulanTerbaik: "Desember hingga April",
      jamPuncak: "20.30 – 01.00 WIB",
      arahLangit: "Kaki kanan rasi Orion, berseberangan dengan Betelgeuse",
      musim: "Langit Malam Awal Tahun",
      faseVisibilitas: "Bintang paling terang di rasi Orion",
    },
    ringkasan:
      "Bintang superraksasa biru berkekuatan luar biasa di kaki Orion yang memancarkan cahaya 120.000 kali lebih kuat dari Matahari.",
    penjelasanLengkap:
      "Meskipun dinamai Beta Orionis, Rigel umumnya lebih terang daripada Alpha Orionis (Betelgeuse). Rigel adalah sistem bintang majemuk dengan komponen utama berupa superraksasa biru panas. Suhunya yang ekstrem menghasilkan warna putih kebiruan yang tajam.",
    caraMenemukan:
      "Cari rasi Orion, lalu lihat ke arah sudut diagonal berlawanan dari Betelgeuse (ke arah kaki pemburu). Bintang biru yang luar biasa terang itu adalah Rigel.",
    faktaMenarik:
      "Cahaya Rigel yang menabrak nebula debu di dekatnya memantulkan fenomena indah yang dikenal sebagai Nebula Kepala Penyihir (Witch Head Nebula).",
    tersedia: true,
  },
  {
    id: "antares",
    nama: "Antares (Jantung Kalajengking)",
    namaIlmiah: "Alpha Scorpii",
    rasi: "Scorpius (Kalajengking)",
    magnitudo: 1.06,
    jarakTahunCahaya: "550 tahun cahaya",
    warna: "Merah Menyala",
    tipe: "Superraksasa Merah (M-type Supergiant)",
    suhu: "3.400 Kelvin",
    waktuPengamatan: {
      bulanTerbaik: "Mei hingga September",
      jamPuncak: "20.00 – 02.00 WIB",
      arahLangit: "Tenggara menanjak ke Zenit lalu ke Barat",
      musim: "Musim Kemarau di Indonesia (Langit Malam Musim Panas)",
      faseVisibilitas: "Sangat mudah terlihat di pusat rasi Scorpius",
    },
    ringkasan:
      "Bintang merah terang yang menjadi jantung konstelasi Kalajengking, sering dijuluki 'Tandingan Mars' (Anti-Ares).",
    penjelasanLengkap:
      "Nama Antares berasal dari bahasa Yunani kuno yang berarti 'saingan Ares' (Ares adalah dewa perang Yunani, setara dengan Mars dalam mitologi Romawi) karena rona merahnya sering menyamai warna planet Mars saat melintasi jalur ekliptika yang sama.",
    caraMenemukan:
      "Pada malam musim kemarau (Juni-Agustus), pandanglah ke arah langit selatan/tenggara. Temukan formasi bintang melengkung seperti kait kalajengking; Antares adalah permata merah cerah tepat di dada kalajengking.",
    faktaMenarik:
      "Ukuran diameter Antares sekitar 700 kali Matahari. Jantungnya berdenyut perlahan dan dikelilingi oleh awan debu gas kosmik warna-warni yang dikenal sebagai Rho Ophiuchi Cloud Complex.",
    tersedia: true,
  },
  {
    id: "vega",
    nama: "Vega",
    namaIlmiah: "Alpha Lyrae",
    rasi: "Lyra (Kecapi)",
    magnitudo: 0.03,
    jarakTahunCahaya: "25 tahun cahaya",
    warna: "Putih Kebiruan Bersih",
    tipe: "Bintang Deret Utama (A-type Main Sequence)",
    suhu: "9.600 Kelvin",
    waktuPengamatan: {
      bulanTerbaik: "Juli hingga Oktober",
      jamPuncak: "20.00 – 23.30 WIB",
      arahLangit: "Langit Utara Rendah hingga Sedang",
      musim: "Pertengahan hingga Akhir Tahun",
      faseVisibilitas: "Bintang utama pembentuk Segitiga Musim Panas",
    },
    ringkasan:
      "Bintang tolok ukur magnitudo astronomi dan pernah menjadi bintang kutub utara Bumi ribuan tahun silam.",
    penjelasanLengkap:
      "Vega adalah salah satu bintang paling penting dalam sejarah astronomi setelah Matahari. Vega adalah bintang pertama selain Matahari yang difoto dan spektrumnya dianalisis. Bersama Altair dan Deneb, Vega membentuk asterisma terkenal 'Segitiga Musim Panas' (Summer Triangle).",
    caraMenemukan:
      "Arahkan pandangan ke langit bagian timur laut hingga utara pada malam hari bulan Juli sampai September. Vega bersinar biru keputihan tanpa ada bintang lain yang menandingi kecerahannya di sektor langit tersebut.",
    faktaMenarik:
      "Karena gerak presesi sumbu Bumi, sekitar tahun 12.000 Masehi kelak, Vega akan kembali menjadi Bintang Kutub Utara menggantikan Polaris.",
    tersedia: true,
  },
  {
    id: "polaris",
    nama: "Polaris (Bintang Kutub Utara)",
    namaIlmiah: "Alpha Ursae Minoris",
    rasi: "Ursa Minor (Beruang Kecil)",
    magnitudo: 1.98,
    jarakTahunCahaya: "433 tahun cahaya",
    warna: "Kuning Keputihan",
    tipe: "Superraksasa Cepheid Variabel",
    suhu: "6.000 Kelvin",
    waktuPengamatan: {
      bulanTerbaik: "Sepanjang Tahun (Tergantung Lintang Pengamat)",
      jamPuncak: "20.00 – 04.00 WIB",
      arahLangit: "Tepat di Ufuk Utara (0° Azimuth Utara)",
      musim: "Terlihat di wilayah Indonesia bagian utara khatulistiwa (Medan, Aceh, Manado)",
      faseVisibilitas: "Posisi nyaris tidak pernah bergeser di langit utara",
    },
    ringkasan:
      "Bintang pemandu kompas alamiah yang terletak tepat di atas sumbu rotasi kutub utara Bumi.",
    penjelasanLengkap:
      "Polaris terkenal bukan karena kecerahannya (berada di peringkat ke-48 bintang terang), melainkan karena lokasinya yang berjarak kurang dari 1 derajat dari Kutub Langit Utara. Akibatnya, saat Bumi berotasi, seluruh langit tampak berputar mengelilingi Polaris sementara Polaris sendiri tampak diam di tempat.",
    caraMenemukan:
      "Temukan 'Gayung Besar' (Big Dipper) di rasi Ursa Major. Tarik garis dari dua bintang di tepi gayung (Merak dan Dubhe) sejauh 5 kali jarak keduanya ke arah atas; Anda akan langsung menjumpai Polaris.",
    faktaMenarik:
      "Dari Indonesia yang berada di garis khatulistiwa, Polaris tampak sangat rendah tepat di atas cakrawala utara, menjadikannya bukti visual langsung bahwa Bumi berbentuk bulat.",
    tersedia: true,
  },
  {
    id: "aldebaran",
    nama: "Aldebaran",
    namaIlmiah: "Alpha Tauri",
    rasi: "Taurus (Banteng)",
    magnitudo: 0.85,
    jarakTahunCahaya: "65.3 tahun cahaya",
    warna: "Merah Oranye",
    tipe: "Raksasa Oranye (K-type Giant)",
    suhu: "3.900 Kelvin",
    waktuPengamatan: {
      bulanTerbaik: "November hingga Maret",
      jamPuncak: "20.00 – 01.00 WIB",
      arahLangit: "Timur Laut bergerak ke Barat",
      musim: "Langit Malam Awal Tahun",
      faseVisibilitas: "Tampak sebagai mata berapi dari sang Banteng",
    },
    ringkasan:
      "Bintang raksasa jingga kemerahan yang seolah memimpin gugus bintang Pleiades di langit malam.",
    penjelasanLengkap:
      "Nama Aldebaran berasal dari bahasa Arab 'Al Dabaran' yang berarti 'sang pengikut', karena bintang ini selalu tampak terbit mengikuti gugus bintang Pleiades (Tujuh Bidadari). Aldebaran berukuran sekitar 44 kali diameter Matahari dan tampak terletak di depan gugus bintang Hyades.",
    caraMenemukan:
      "Ikuti garis tiga bintang sabuk Orion ke arah atas/barat laut. Bintang oranye pertama yang terang dan menyolok adalah Aldebaran.",
    faktaMenarik:
      "Wahana antariksa tak berawak Pioneer 10 milik NASA saat ini sedang meluncur ke arah Aldebaran dan diperkirakan akan melintas di dekatnya dalam waktu sekitar 2 juta tahun lagi.",
    tersedia: true,
  },
];

const g = globalThis as unknown as { bintangTiruan?: Bintang[] };
export const dataBintang: Bintang[] = (g.bintangTiruan ??= [
  ...dataBintangAwal,
]);

export function namaBintangSudahAda(nama: string): boolean {
  const dicari = nama.trim().toLowerCase();
  return dataBintang.some((b) => b.nama.trim().toLowerCase() === dicari);
}

const idBintangAwal = new Set(dataBintang.map((bintang) => bintang.id));

export function ambilBintang(id: string): Bintang | undefined {
  return dataBintang.find((bintang) => bintang.id === id);
}

export function ubahBintang(
  id: string,
  perubahan: Partial<
    Pick<
      MasukanBintang,
      | "nama"
      | "namaIlmiah"
      | "rasi"
      | "bulanTerbaik"
      | "ringkasan"
      | "tersedia"
    >
  >,
): Bintang | null {
  const bintang = ambilBintang(id);
  if (!bintang) return null;
  if (perubahan.nama !== undefined) bintang.nama = perubahan.nama;
  if (perubahan.namaIlmiah !== undefined) bintang.namaIlmiah = perubahan.namaIlmiah;
  if (perubahan.rasi !== undefined) bintang.rasi = perubahan.rasi;
  if (perubahan.bulanTerbaik !== undefined) {
    bintang.waktuPengamatan.bulanTerbaik = perubahan.bulanTerbaik;
  }
  if (perubahan.ringkasan !== undefined) bintang.ringkasan = perubahan.ringkasan;
  if (perubahan.tersedia !== undefined) bintang.tersedia = perubahan.tersedia;
  return bintang;
}

export function hapusBintang(id: string): "tidak-ada" | "terlindungi" | "berhasil" {
  if (!ambilBintang(id)) return "tidak-ada";
  if (idBintangAwal.has(id)) return "terlindungi";
  const indeks = dataBintang.findIndex((bintang) => bintang.id === id);
  dataBintang.splice(indeks, 1);
  return "berhasil";
}

function buatSlug(nama: string): string {
  const dasar = nama
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const awalan = dasar || "bintang";
  if (!dataBintang.some((b) => b.id === awalan)) return awalan;
  let nomor = 2;
  while (dataBintang.some((b) => b.id === `${awalan}-${nomor}`)) {
    nomor += 1;
  }
  return `${awalan}-${nomor}`;
}

export function tambahBintang(masukan: MasukanBintang): Bintang {
  const id = buatSlug(masukan.nama);
  const bintangBaru: Bintang = {
    id,
    nama: masukan.nama,
    namaIlmiah: masukan.namaIlmiah,
    rasi: masukan.rasi,
    magnitudo: 1.2,
    jarakTahunCahaya: "Data estimasi pengamat",
    warna: "Putih Keemasan",
    tipe: "Bintang Katalog Komunitas",
    suhu: "Belum terukur",
    waktuPengamatan: {
      bulanTerbaik: masukan.bulanTerbaik,
      jamPuncak: "20.00 – 01.00 WIB",
      arahLangit: "Menyesuaikan posisi rasi " + masukan.rasi,
      musim: "Berdasarkan catatan pengamat",
      faseVisibilitas: masukan.tersedia
        ? "Tampak dari langit Indonesia"
        : "Perlu kondisi langit khusus / teleskop",
    },
    ringkasan: masukan.ringkasan,
    penjelasanLengkap: masukan.ringkasan,
    caraMenemukan: `Arahkan pengamatan ke rasi ${masukan.rasi} pada periode ${masukan.bulanTerbaik}.`,
    faktaMenarik:
      "Ditambahkan melalui formulir observasi Web Langit.",
    tersedia: masukan.tersedia,
  };
  dataBintang.push(bintangBaru);
  return bintangBaru;
}

export const dataFenomena: FenomenaLangit[] = [
  {
    id: "hujan-meteor-perseid",
    nama: "Hujan Meteor Perseid",
    kategori: "Hujan Meteor",
    tanggalPuncak: "12 – 13 Agustus (Setiap Tahun)",
    periodeAktif: "17 Juli hingga 24 Agustus",
    arahPandang: "Langit Timur Laut (Konstelasi Perseus)",
    alatObservasi: "Mata Telanjang",
    ringkasan:
      "Salah satu hujan meteor paling spektakuler dengan intensitas hingga 60–100 meteor per jam melesat di langit malam.",
    penjelasan:
      "Hujan meteor Perseid terjadi ketika Bumi melintasi sisa-sisa puing debu yang ditinggalkan oleh komet 109P/Swift-Tuttle. Puing-puing es dan debu ini memasuki atmosfer Bumi pada kecepatan sekitar 59 km/detik dan terbakar menghasilkan garis-garis cahaya terang yang indah.",
    tipsMelihat: [
      "Waktu terbaik adalah antara pukul 01.00 WIB dini hari hingga menjelang subuh.",
      "Cari lokasi terbuka yang bebas dari lampu kota dan polusi cahaya.",
      "Hindari penggunaan layar ponsel agar mata terbiasa beradaptasi dengan kegelapan (sekitar 20 menit).",
      "Tidak memerlukan teleskop karena meteor melintas cepat di bidang pandang langit yang luas.",
    ],
  },
  {
    id: "hujan-meteor-geminid",
    nama: "Hujan Meteor Geminid",
    kategori: "Hujan Meteor",
    tanggalPuncak: "13 – 14 Desember (Setiap Tahun)",
    periodeAktif: "4 Desember hingga 20 Desember",
    arahPandang: "Langit Timur menanjak ke Zenit (Rasi Gemini)",
    alatObservasi: "Mata Telanjang",
    ringkasan:
      "Hujan meteor paling konsisten dan melimpah sepanjang tahun, terkenal dengan meteornya yang berwarna-warni.",
    penjelasan:
      "Berbeda dari mayoritas hujan meteor yang berasal dari komet es, Geminid berasal dari asteroid berbatu 3200 Phaethon. Karena puing batunya lebih padat, meteor Geminid seringkali terbakar lebih lambat dan menghasilkan bola api (fireball) multi-warna putih, kuning, dan hijau.",
    tipsMelihat: [
      "Mulai dapat diamati sejak pukul 21.00 WIB dan mencapai puncaknya pukul 02.00 dini hari.",
      "Intensitas dapat mencapai 120 meteor per jam pada kondisi langit gelap sempurna.",
      "Baringkan tubuh di atas tikar/matras agar leher tidak pegal saat memandang ke arah zenit langit.",
    ],
  },
  {
    id: "supermoon-perigee",
    nama: "Supermoon (Purnama Perigi)",
    kategori: "Supermoon",
    tanggalPuncak: "Siklus Tertentu (Biasanya 3-4 kali dalam setahun)",
    periodeAktif: "Sepanjang malam saat Bulan Purnama di titik perigi",
    arahPandang: "Langit Timur saat senja menuju Barat saat fajar",
    alatObservasi: "Mata Telanjang & Teleskop",
    ringkasan:
      "Bulan purnama berada di titik terdekat dengan Bumi (Perigee), tampak 14% lebih besar dan 30% lebih terang dari biasanya.",
    penjelasan:
      "Karena orbit Bulan mengelilingi Bumi berbentuk elips, terdapat titik terjauh (apogee) sekitar 405.000 km dan titik terdekat (perigee) sekitar 363.000 km. Ketika fase purnama bertepatan dengan posisi perigee, terjadilah fenomena Supermoon yang memukau.",
    tipsMelihat: [
      "Waktu paling dramatis adalah sesaat setelah Bulan terbit di ufuk timur (sekitar pukul 18.00–18.30 WIB).",
      "Ilusi bulan (Moon Illusion) di dekat cakrawala membuat ukuran Bulan tampak jauh lebih raksasa berlatar pepohonan atau gedung.",
      "Gunakan binokular untuk melihat kawah kawah dan dataran gelap basaltik (maria) Bulan dengan detail luar biasa.",
    ],
  },
  {
    id: "gerhana-bulan-total",
    nama: "Gerhana Bulan Total (Blood Moon)",
    kategori: "Gerhana",
    tanggalPuncak: "Periodik (Sesuai Siklus Saros)",
    periodeAktif: "Durasi fase totalitas berlangsung sekitar 60–85 menit",
    arahPandang: "Tergantung waktu kejadian (Tengah Langit / Barat)",
    alatObservasi: "Mata Telanjang & Teleskop",
    ringkasan:
      "Bulan sepenuhnya masuk ke dalam bayangan umbra Bumi dan berubah warna menjadi merah bata yang mistis.",
    penjelasan:
      "Saat Gerhana Bulan Total, Bumi berada tepat di antara Matahari dan Bulan. Cahaya matahari yang melewati atmosfer Bumi dihamburkan; hanya gelombang cahaya merah panjang yang lolos dan dibiaskan ke permukaan Bulan, menghasilkan warna merah tembaga yang mempesona.",
    tipsMelihat: [
      "Sangat aman dilihat langsung dengan mata telanjang tanpa kacamata pelindung apa pun.",
      "Amati perubahan warna bertahap dari putih cerah, gelap keabuan, hingga merah bata saat totalitas.",
      "Abadikan dengan kamera berlensa tele atau hubungkan kamera ponsel ke okuler teleskop.",
    ],
  },
  {
    id: "konjungsi-planet-agung",
    nama: "Konjungsi Planet (Pertemuan Sejajar Planet)",
    kategori: "Konjungsi Planet",
    tanggalPuncak: "Terjadi berkala (Misal: Venus & Jupiter / Mars & Saturnus)",
    periodeAktif: "Beberapa hari sebelum dan sesudah titik terdekat",
    arahPandang: "Langit Barat sesaat setelah matahari terbenam atau Timur saat subuh",
    alatObservasi: "Mata Telanjang & Teleskop",
    ringkasan:
      "Dua atau lebih planet tata surya tampak berdampingan sangat rapat di langit malam seperti sepasang bintang kembar.",
    penjelasan:
      "Meskipun di ruang angkasa planet-planet terpisah jutaan kilometer, dari sudut pandang pengamat di Bumi, posisi orbit mereka tampak berada pada garis bujur langit yang sama, menciptakan pemandangan pertemuan kosmik yang menakjubkan.",
    tipsMelihat: [
      "Perhatikan kilau planet yang tidak berkelap-kelip (cahaya konstan) berbeda dari bintang sejati.",
      "Dengan teleskop kecil, Anda bisa melihat cincin Saturnus dan 4 bulan Galileo milik Jupiter sekaligus dalam satu medan pandang.",
    ],
  },
];

export const dataJadwalBulan: JadwalBulan[] = [
  {
    bulan: "Januari – Februari",
    musim: "Langit Awal Tahun (Musim Hujan)",
    bintangDominan: ["Sirius", "Betelgeuse", "Rigel", "Canopus", "Aldebaran"],
    fenomenaUtama: "Rasi Orion & Segitiga Musim Dingin berada di posisi tertinggi (Zenit).",
    fokusArah: "Arah Timur hingga Zenit (pukul 20.00 – 00.00 WIB)",
    catatanObservasi:
      "Waktu emas untuk mengamati rasi bintang Orion yang legendaris dan bintang Sirius yang berkilau paling terang.",
  },
  {
    bulan: "Maret – April",
    musim: "Peralihan Menuju Kemarau",
    bintangDominan: ["Regulus (Leo)", "Spica (Virgo)", "Sirius (Mulai condong ke Barat)"],
    fenomenaUtama: "Rasi Singa (Leo) dan Galaksi di Virgo mulai mendominasi langit malam.",
    fokusArah: "Langit Tengah dan Timur (pukul 20.00 – 01.00 WIB)",
    catatanObservasi:
      "Bintang Spica yang biru keputihan mulai tampak menanjak dari ufuk timur setelah jam delapan malam.",
  },
  {
    bulan: "Mei – Juni",
    musim: "Awal Musim Kemarau",
    bintangDominan: ["Antares (Scorpius)", "Arcturus (Bootes)", "Alpha Centauri"],
    fenomenaUtama: "Pusat Galaksi Bima Sakti (Milky Way Core) mulai terbit indah dari ufuk tenggara.",
    fokusArah: "Tenggara ke Selatan (pukul 20.30 – 02.00 WIB)",
    catatanObservasi:
      "Langit malam mulai sangat cerah tanpa banyak awan hujan. Rasi Kalajengking dengan bintang merah Antares tampak megah.",
  },
  {
    bulan: "Juli – Agustus",
    musim: "Puncak Musim Kemarau (Musim Pengamatan Terbaik)",
    bintangDominan: ["Antares", "Vega", "Altair", "Deneb"],
    fenomenaUtama: "Hujan Meteor Perseid (12-13 Agustus) & Busur Galaksi Bima Sakti melintang di atas kepala.",
    fokusArah: "Zenit hingga Timur Laut (pukul 21.00 – 04.00 WIB)",
    catatanObservasi:
      "Bulan terbaik untuk stargazing di Indonesia! Sabuk Bima Sakti terlihat jelas dengan mata telanjang di lokasi minim polusi.",
  },
  {
    bulan: "September – Oktober",
    musim: "Akhir Musim Kemarau",
    bintangDominan: ["Vega (Lyra)", "Altair (Aquila)", "Fomalhaut (Piscis Austrinus)"],
    fenomenaUtama: "Asterisma Segitiga Musim Panas (Vega, Deneb, Altair) membelah langit barat.",
    fokusArah: "Barat Laut ke Zenit (pukul 19.30 – 23.00 WIB)",
    catatanObservasi:
      "Bintang Fomalhaut yang kesepian tampak terang benderang sendirian di langit selatan.",
  },
  {
    bulan: "November – Desember",
    musim: "Awal Musim Hujan",
    bintangDominan: ["Aldebaran (Taurus)", "Betelgeuse", "Gugus Bintang Pleiades", "Rigel"],
    fenomenaUtama: "Hujan Meteor Geminid (13-14 Desember) & Terbitnya rasi pemburu Orion.",
    fokusArah: "Langit Timur (pukul 21.00 – 03.00 WIB)",
    catatanObservasi:
      "Gugus Bintang Tujuh Bidadari (Pleiades) tampak berkerumun indah mendahului rasi Orion.",
  },
];

export const dataFitur = dataBintang;

