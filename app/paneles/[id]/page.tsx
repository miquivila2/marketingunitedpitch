import { notFound } from "next/navigation";
import { StageshowSolo } from "@/components/stageshow/gallery";
import { PANELS } from "@/components/stageshow/catalog";

const PANEL_SHOWS = PANELS.flatMap((p) => p.shows);

export const metadata = { title: "Stageshow" };

export function generateStaticParams() {
  return PANEL_SHOWS.map((s) => ({ id: s.id }));
}

/** One panel's stageshow on its own, for embedding and for filming it (`?still=1` holds its poster). */
export default async function PanelShowPage({ params, searchParams }: PageProps<"/paneles/[id]">) {
  const { id } = await params;
  const { still } = await searchParams;
  if (!PANEL_SHOWS.some((s) => s.id === id)) notFound();
  return <StageshowSolo id={id} still={still === "1"} />;
}
