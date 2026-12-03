import { redirect } from "next/navigation";
import { dataBintang } from "@/lib/data";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return dataBintang.map((b) => ({ id: b.id }));
}

export default async function FiturRedirectPage({ params }: Props) {
  const { id } = await params;
  redirect(`/bintang/${id}`);
}
