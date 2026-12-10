import { ambilCuaca } from "@/lib/eksternal/cuaca";

export default async function KartuCuaca() {
  const cuaca = await ambilCuaca();

  if (!cuaca) {
    return (
      <p
        role="status"
        className="rounded-xl border border-amber-400/40 bg-amber-400/10 p-4 text-sm text-amber-100"
      >
        Data suhu kampus belum tersedia. Katalog tetap dapat digunakan.
      </p>
    );
  }

  return (
    <p className="rounded-xl border border-slate-700 bg-slate-900/80 p-4 text-sm text-slate-200">
      Suhu di sekitar kampus:{" "}
      <strong className="text-amber-300">{cuaca.suhuC} °C</strong> (data pukul{" "}
      {cuaca.waktu.slice(11)} WIB, sumber Open-Meteo)
    </p>
  );
}
