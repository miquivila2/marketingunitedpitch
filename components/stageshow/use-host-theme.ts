"use client";

import { useSyncExternalStore } from "react";

const subscribe = (notify: () => void) => {
  const o = new MutationObserver(notify);
  o.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => o.disconnect();
};

/** The page's theme (`data-theme` on <html>, app/layout.tsx), so a stage draws its inks and shadows for it. */
export function useHostTheme(): "light" | "dark" {
  return useSyncExternalStore(
    subscribe,
    () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light"),
    () => "light",
  );
}

/** A design token's value for the page's theme right now (`useToken("--agent")`). A canvas cannot read a CSS variable. */
export function useToken(name: string): string | undefined {
  return useSyncExternalStore(
    subscribe,
    () => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || undefined,
    () => undefined,
  );
}
