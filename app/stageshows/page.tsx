import { StageshowGallery } from "@/components/stageshow/gallery";
import { SHOWS } from "@/components/stageshow/catalog";

export const metadata = { title: "Recorrido" };

/** Animated demos of each campaign step, under the journey road. Framed by the OBLIVION shell's Recorrido tab. */
export default function StageshowsPage() {
  return <StageshowGallery title="Recorrido" layout="stageshows" groups={[{ id: "journey", shows: SHOWS }]} road carousel />;
}
