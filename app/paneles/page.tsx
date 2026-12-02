import { StageshowGallery } from "@/components/stageshow/gallery";
import { PANELS } from "@/components/stageshow/catalog";

export const metadata = { title: "Paneles" };

/** The product's panels, each screen as a stageshow. Framed by the OBLIVION shell's Paneles tab. */
export default function PanelesPage() {
  return <StageshowGallery title="Paneles" layout="panels" groups={PANELS} />;
}
