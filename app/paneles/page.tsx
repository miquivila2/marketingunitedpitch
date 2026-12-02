import { StageshowGallery } from "@/components/stageshow/gallery";
import { PANELS } from "@/components/stageshow/catalog";

export const metadata = { title: "Paneles" };

/** The product's two panels, each with its intro and its screens as stageshows. Framed by the OBLIVION shell's Paneles tab. */
export default function PanelesPage() {
  return (
    <StageshowGallery
      title="Paneles"
      lead="El producto tiene dos paneles: la oficina trabaja en la web y la gente en plaza usa una app en el móvil."
      layout="panels"
      groups={PANELS}
      carousel
    />
  );
}
