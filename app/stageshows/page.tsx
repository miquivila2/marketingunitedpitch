import { StageshowGallery } from "@/components/stageshow/gallery";

export const metadata = { title: "Demo" };

/** Animated demos of each main feature, one per MVP wireframe screen. Framed by the OBLIVION shell's Demo tab. */
export default function StageshowsPage() {
  return <StageshowGallery />;
}
