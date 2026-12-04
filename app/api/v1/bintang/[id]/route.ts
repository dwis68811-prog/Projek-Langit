import {
  ambilBintang,
  hapusBintang,
  ubahBintang,
} from "@/lib/data";
import { bacaId, bacaJson, galatValidasi, problem } from "@/lib/api/problem";
import { skemaBintangUbahApi } from "@/lib/skema";

type Ctx = { params: Promise<{ id: string }> };

const idTidakSah = () =>
  problem(400, "Bad Request", {
    detail: "id harus berupa slug bintang yang tidak kosong.",
  });

const tidakAda = (id: string) =>
  problem(404, "Not Found", {
    detail: `Bintang ${id} tidak ditemukan.`,
  });

export async function GET(_request: Request, { params }: Ctx) {
  const id = await bacaId(params);
  if (id === null) return idTidakSah();
  const bintang = ambilBintang(id);
  return bintang ? Response.json(bintang) : tidakAda(id);
}

export async function PATCH(request: Request, { params }: Ctx) {
  const id = await bacaId(params);
  if (id === null) return idTidakSah();
  if (!ambilBintang(id)) return tidakAda(id);

  const body = await bacaJson(request);
  if (!body.ok) return body.res;
  if (
    typeof body.data === "object" &&
    body.data !== null &&
    !Array.isArray(body.data) &&
    Object.keys(body.data).length === 0
  ) {
    return problem(422, "Unprocessable Content", {
      detail: "Kirim minimal satu field yang diubah.",
      errors: {},
    });
  }

  const hasil = skemaBintangUbahApi.safeParse(body.data);
  if (!hasil.success) return galatValidasi(hasil.error);

  const bintang = ubahBintang(id, hasil.data);
  return bintang ? Response.json(bintang) : tidakAda(id);
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const id = await bacaId(params);
  if (id === null) return idTidakSah();

  const hasil = hapusBintang(id);
  if (hasil === "tidak-ada") return tidakAda(id);
  if (hasil === "terlindungi") {
    return problem(409, "Conflict", {
      detail: "Bintang awal katalog tidak dapat dihapus.",
    });
  }
  return new Response(null, { status: 204 });
}
