"use client";

import { useEffect } from "react";
import { PAGE, isShellMessage, type PageMessage, type Theme } from "@/lib/embed";

/**
 * Runs in every NEXORA page. When the page is framed by the OBLIVION shell it follows the shell's
 * light/dark and reports its own theme and background, so the shell can wear the page's color.
 * Outside a frame it does nothing.
 */
export function EmbedBridge() {
  useEffect(() => {
    if (window.parent === window) return;
    const root = document.documentElement;
    const report = (cause: PageMessage["cause"]) => {
      const theme: Theme = root.dataset.theme === "dark" ? "dark" : "light";
      // The color at the page's top edge (where it meets the shell's selected tab): the first painted background there, else the canvas token.
      let el: Element | null = document.elementFromPoint(innerWidth / 2, Math.min(innerHeight - 1, 12));
      let background = "";
      while (el && !background) {
        const c = getComputedStyle(el).backgroundColor;
        if (c && c !== "rgba(0, 0, 0, 0)" && c !== "transparent") background = c;
        el = el.parentElement;
      }
      background ||= getComputedStyle(root).getPropertyValue("--color-canvas").trim();
      const msg: PageMessage = { source: PAGE, type: "surface", theme, background, cause };
      window.parent.postMessage(msg, location.origin);
    };
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== location.origin || !isShellMessage(e.data)) return;
      if (root.dataset.theme !== e.data.theme) {
        root.dataset.theme = e.data.theme;
        try { localStorage.setItem("theme", e.data.theme); } catch {}
      } else report("load");
    };
    // The page's own theme toggle (or the shell) changes data-theme: report every change.
    const mo = new MutationObserver(() => report("change"));
    mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    window.addEventListener("message", onMessage);
    report("load");
    return () => {
      mo.disconnect();
      window.removeEventListener("message", onMessage);
    };
  }, []);
  return null;
}
