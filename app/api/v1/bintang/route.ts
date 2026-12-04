import type { NextRequest } from "next/server";
import { z } from "zod";
import {
  ambilBintang,
  dataBintang,
  namaBintangSudahAda,
  tambahBintang,
} from "@/lib/data";
import { bacaJson, galatValidasi, problem } from "@/lib/api/problem";
import { skemaBintangBaruApi, skemaKueriBintang } from "@/lib/skema";

export async function GET(request: NextRequest) {
  const kueri = skemaKueriBintang.safeParse(
    Object.fromEntries(request.nextUrl.searchParams),
  );
  if (!kueri.success) {
    return problem(400, "Bad Request", {
      detail: "Parameter kueri tidak valid.",
      errors: z.flattenError(kueri.error).fieldErrors,
    });
  }

  const { halaman, batas, rasi } = kueri.data;
  const data = rasi
    ? dataBintang.filter((bintang) => bintang.rasi.startsWith(rasi))
    : dataBintang;
  const total = data.length;
  const awal = (halaman - 1) * batas;
  return Response.json({
    data: data.slice(awal, awal + batas),
    meta: { halaman, batas, total },
  });
}

export async function POST(request: Request) {
  const body = await bacaJson(request);
  if (!body.ok) return body.res;

  const hasil = skemaBintangBaruApi.safeParse(body.data);
  if (!hasil.success) return galatValidasi(hasil.error);
  if (namaBintangSudahAda(hasil.data.nama)) {
    return problem(409, "Conflict", {
      detail: "Nama bintang sudah dipakai entri lain.",
    });
  }

  const bintang = tambahBintang(hasil.data);
  if (!ambilBintang(bintang.id)) {
    return problem(500, "Internal Server Error", {
      detail: "Data bintang gagal disimpan.",
    });
  }
  return Response.json(bintang, {
    status: 201,
    headers: { Location: `/api/v1/bintang/${bintang.id}` },
  });
}
