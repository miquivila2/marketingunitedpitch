"use client";

import dynamic from "next/dynamic";

/** The shell reads the browser (theme, hash, window.Oblivion) on its first render, so it only renders on the client. */
export const ShellLoader = dynamic(() => import("@/components/oblivion/oblivion-shell").then((m) => m.OblivionShell), {
  ssr: false,
  loading: () => <div className="fixed inset-0 bg-[#08090b]" aria-busy="true" aria-label="Cargando la revisión" />,
});
