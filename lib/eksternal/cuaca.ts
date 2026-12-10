import "server-only";

import { z } from "zod";

const skemaCuaca = z.object({
  current: z.object({
    time: z.string(),
    temperature_2m: z.number(),
  }),
});

export type Cuaca = {
  suhuC: number;
  waktu: string;
};

export async function ambilCuaca(
  latitude = -6.23,
  longitude = 106.78,
): Promise<Cuaca | null> {
  try {
    const url = new URL(
      process.env.CUACA_API_URL ??
        "https://api.open-meteo.com/v1/forecast",
    );
    url.searchParams.set("latitude", String(latitude));
    url.searchParams.set("longitude", String(longitude));
    url.searchParams.set("current", "temperature_2m");
    url.searchParams.set("timezone", "Asia/Jakarta");

    const response = await fetch(url, {
      signal: AbortSignal.timeout(3000),
    });

    if (!response.ok) {
      console.error("cuaca: status", response.status);
      return null;
    }

    const result = skemaCuaca.safeParse(await response.json());
    if (!result.success) {
      console.error("cuaca: format respons berubah");
      return null;
    }

    return {
      suhuC: result.data.current.temperature_2m,
      waktu: result.data.current.time,
    };
  } catch (error) {
    console.error(
      "cuaca: gagal",
      error instanceof Error ? error.name : "UnknownError",
    );
    return null;
  }
}
