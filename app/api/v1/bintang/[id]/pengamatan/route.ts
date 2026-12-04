import { ambilBintang } from "@/lib/data";
import { bacaId, problem } from "@/lib/api/problem";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Ctx) {
  const id = await bacaId(params);
  if (id === null) {
    return problem(400, "Bad Request", {
      detail: "id harus berupa slug bintang yang tidak kosong.",
    });
  }
  const bintang = ambilBintang(id);
  if (!bintang) {
    return problem(404, "Not Found", {
      detail: `Bintang ${id} tidak ditemukan.`,
    });
  }
  return Response.json({ data: bintang.waktuPengamatan });
}
