import { notFound } from "next/navigation";
import { StageshowSolo } from "@/components/stageshow/gallery";
import { SHOWS } from "@/components/stageshow/catalog";

export const metadata = { title: "Stageshow" };

export function generateStaticParams() {
  return SHOWS.map((s) => ({ id: s.id }));
}

/** One stageshow on its own, for embedding and for filming it (`?still=1` holds its poster). */
export default async function StageshowPage({ params, searchParams }: PageProps<"/stageshows/[id]">) {
  const { id } = await params;
  const { still } = await searchParams;
  if (!SHOWS.some((s) => s.id === id)) notFound();
  return <StageshowSolo id={id} still={still === "1"} />;
}
