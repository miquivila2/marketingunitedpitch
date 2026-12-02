import { ShellLoader } from "@/components/oblivion/shell-loader";

export const metadata = { title: { absolute: "Pitch · Marketing United" } };

/** OBLIVION's review shell for team and client: Recorrido, Paneles and Wireframe. */
export default function ReviewPage() {
  return (
    <>
      {/* The shell's own faces, as in the Oblivion canvas (Geist, Geist Mono, Bruno Ace for the wordmark). Only this page uses them. */}
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600&family=Geist+Mono:wght@400;500&family=Bruno+Ace&display=swap" precedence="default" />
      <ShellLoader />
    </>
  );
}
