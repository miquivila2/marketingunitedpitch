"use client";

import * as React from "react";
import * as ReactDOM from "react-dom";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SHELL, isPageMessage, type ShellMessage, type Theme } from "@/lib/embed";
import { playEclipse } from "./eclipse";
import { ReviewLayer } from "./review-menu";
import "./vendor/tokens.css";
import "./vendor/bundle.css";
import "./oblivion-shell.css";

/** The Oblivion design system's bundle registers window.Oblivion from window.React (public/oblivion, vendored). */
type Ob = Record<string, React.ComponentType<Record<string, unknown>>>;
declare global {
  interface Window {
    Oblivion?: Ob;
    React?: typeof React;
    ReactDOM?: typeof ReactDOM;
  }
}

type Page = { id: string; label: string; path: string; src: string; /** The name on a phone's single tab, when the full one does not fit beside the buttons. */ short?: string };
/** What Marketing United sees: the campaign journey, the product's panels and the wireframe. Ids are stable: review notes are filed under them. */
const PAGES: Page[] = [
  { id: "stageshows", label: "Recorrido", path: "/stageshows", src: "/stageshows" },
  { id: "panels", label: "Paneles", path: "/paneles", src: "/paneles" },
  { id: "wireframes", label: "Wireframe", path: "/wireframes", src: "/wireframes" },
];
/**
 * The pages' ground in a theme (the `canvas` token of app/globals.css), read off a probe: what the shell wears until a
 * page has reported its own color, so switching theme or opening a tab never shows the shell without a ground.
 */
function canvasOf(theme: Theme): string {
  const probe = document.createElement("div");
  probe.dataset.theme = theme;
  probe.style.display = "none";
  document.body.appendChild(probe);
  const c = getComputedStyle(probe).getPropertyValue("--canvas").trim();
  probe.remove();
  return c;
}
/** Key for the last background any page reported in a theme. */
const LAST = "\u0000last";
const COMPACT_BELOW = 760;
const SPEC = { margin: 14, radius: 22, size: "xs", header: "mark", footer: false };
const BAND = 44; // header pocket height at xs (88 × 0.5): the wide rail sits in it.
const ROW_H = 40;

const toShell = (t: Theme) => (t === "dark" ? "night" : "day");
const readTheme = (): Theme => {
  try {
    const t = localStorage.getItem("theme");
    if (t === "dark" || t === "light") return t;
  } catch {}
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

function useOblivion() {
  const [ob, setOb] = useState<Ob | null>(() => window.Oblivion ?? null);
  useEffect(() => {
    if (window.Oblivion) return;
    window.React = React;
    window.ReactDOM = ReactDOM;
    const s = document.createElement("script");
    s.src = "/oblivion/bundle.js";
    s.onload = () => setOb(window.Oblivion ?? null);
    document.head.appendChild(s);
  }, []);
  return ob;
}

/**
 * OBLIVION review shell: the design system's MorphShell framing the demos and the wireframe.
 * The shell and every page share light/dark both ways, and the shell wears the active page's background.
 */
export function OblivionShell() {
  const ob = useOblivion();
  const [theme, setTheme] = useState<Theme>(readTheme);
  const [pageId, setPageId] = useState(() => PAGES.find((p) => `#${p.id}` === location.hash)?.id ?? PAGES[0].id);
  // What each page reported as its background, per theme. A page that has not reported yet (a tab opened for the first
  // time, or after the theme changed) borrows the last color seen in this theme, so the shell never drops its ground.
  const [bg, setBg] = useState<Record<Theme, Record<string, string>>>(() => ({ light: { [LAST]: canvasOf("light") }, dark: { [LAST]: canvasOf("dark") } }));
  const [w, setW] = useState(1440);
  const [open, setOpen] = useState(false);
  const frames = useRef(new Map<string, HTMLIFrameElement>());
  const themeRef = useRef(theme);
  const [eclipsing, setEclipsing] = useState(false);
  // Review: right click inside a framed page opens the marking menu; Revisar shows or hides the notes and stickers.
  const [notesVisible, setNotesVisible] = useState(true);
  const [noteCount, setNoteCount] = useState({ here: 0, total: 0 });
  // With an invite, Revisar can narrow the notes to the viewer's own ("Solo mías"). Everyone sees all by default.
  const [author, setAuthor] = useState<string | null>(null);
  const [onlyMine, setOnlyMine] = useState(false);
  // "Revisar" opens the notes panel: every saved note, the switch that shows them on the page, and "Copiar todo".
  const [panel, setPanel] = useState<{ top: number; left: number } | null>(null);
  const [panelEl, setPanelEl] = useState<HTMLDivElement | null>(null);
  const pathLabel = useCallback((path: string) => PAGES.find((p) => path === p.path || path.startsWith(`${p.path}/`))?.label ?? path, []);
  const onCount = useCallback((here: number, total: number) => setNoteCount((c) => (c.here === here && c.total === total ? c : { here, total })), []);
  const [activeFrame, setActiveFrame] = useState<HTMLIFrameElement | null>(null);
  const eclipse = useRef<{ cancel: () => void } | null>(null);
  // The theme button plays the eclipse: the switch happens inside it, behind its veil. A second press lands it at once.
  const toggleTheme = useCallback(() => {
    if (eclipse.current) return eclipse.current.cancel();
    const from = themeRef.current;
    const to: Theme = from === "dark" ? "light" : "dark";
    setEclipsing(true);
    eclipse.current = playEclipse({
      from,
      to,
      mark: document.querySelector(".ob-morph__header .ob-morph__crescent svg"),
      onSwitch: () => setTheme(to),
      onDone: () => {
        eclipse.current = null;
        setEclipsing(false);
      },
    });
  }, []);
  const rootRef = useRef<HTMLDivElement | null>(null);

  // Never frame the shell inside itself (a page linking to "/").
  useEffect(() => {
    if (window.top !== window) location.replace("/stageshows");
  }, []);

  // An invite link (/?r=<token>) signs the reviewer in on the server, which sends them straight back here.
  useEffect(() => {
    const r = new URLSearchParams(location.search).get("r");
    if (r) location.replace(`/api/review/invite?r=${encodeURIComponent(r)}&h=${encodeURIComponent(location.hash.slice(1))}`);
  }, []);

  const broadcast = useCallback((t: Theme) => {
    const msg: ShellMessage = { source: SHELL, type: "theme", theme: t };
    frames.current.forEach((f) => f.contentWindow?.postMessage(msg, location.origin));
  }, []);

  // One theme for the shell, its own <html> and every page.
  useEffect(() => {
    themeRef.current = theme;
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("theme", theme); } catch {}
    broadcast(theme);
  }, [theme, broadcast]);

  // Pages report their theme (their own toggle counts) and background.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== location.origin || !isPageMessage(e.data)) return;
      const entry = [...frames.current.entries()].find(([, f]) => f.contentWindow === e.source);
      if (!entry) return;
      const [id] = entry;
      const { background, theme: t, cause } = e.data;
      setBg((m) => (!background || (m[t][id] === background && m[t][LAST] === background) ? m : { ...m, [t]: { ...m[t], [id]: background, [LAST]: background } }));
      if (cause === "change") setTheme(t); // someone switched theme in the page: the shell and the other pages follow.
      else if (t !== themeRef.current) (e.source as Window).postMessage({ source: SHELL, type: "theme", theme: themeRef.current } satisfies ShellMessage, location.origin);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // Page selection lives in the hash, so a link can open any page.
  const select = useCallback((id: string) => {
    setPageId(id);
    history.replaceState(null, "", `#${id}`);
  }, []);

  const frameRef = (id: string) => (el: HTMLIFrameElement | null) => {
    if (el) frames.current.set(id, el);
    else frames.current.delete(id);
  };
  // The review layer follows the active page's iframe (the element changes when the page or the layout changes).
  useEffect(() => {
    const t = window.setTimeout(() => setActiveFrame(frames.current.get(pageId) ?? null), 0);
    return () => window.clearTimeout(t);
  });
  const onFrameLoad = (id: string) => () => {
    const f = frames.current.get(id);
    f?.contentWindow?.postMessage({ source: SHELL, type: "theme", theme } satisfies ShellMessage, location.origin);
  };

  // Width decides wide vs compact, measured on the shell like the artboard does.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ob]);
  const compact = w < COMPACT_BELOW;

  // Compact list: Escape closes, arrows move.
  useEffect(() => {
    if (!compact || !open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      const i = PAGES.findIndex((p) => p.id === pageId);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const n = (i + (e.key === "ArrowDown" ? 1 : -1) + PAGES.length) % PAGES.length;
        select(PAGES[n].id);
        document.getElementById(`nx-t-${PAGES[n].id}`)?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [compact, open, pageId, select]);

  const current = PAGES.find((p) => p.id === pageId) ?? PAGES[0];
  const pageBg = bg[theme][current.id] ?? bg[theme][LAST];
  const style = useMemo(() => (pageBg ? ({ "--nx-page-bg": pageBg } as React.CSSProperties) : undefined), [pageBg]);

  if (!ob) return <div className="nx-loading" style={style}>Oblivion</div>;
  const { MorphShell, Tabs, Breadcrumbs } = ob;

  const frame = (p: Page, eager: boolean) => (
    <>
      <iframe key={p.id} ref={frameRef(p.id)} className="nx-frame" src={p.src} title={`${p.label}, Marketing United`} loading={eager ? "eager" : "lazy"} onLoad={onFrameLoad(p.id)} />
      {p.id === pageId ? <ReviewLayer frame={activeFrame} visible={notesVisible} onPlaced={() => setNotesVisible(true)} onCount={onCount} onlyMine={onlyMine} onAuthor={setAuthor} panel={panel ? panelEl : null} onVisibleChange={setNotesVisible} viewLabel={current.label} pathLabel={pathLabel} /> : null}
    </>
  );
  const toggleNotes = (e: React.MouseEvent<HTMLButtonElement>) => {
    const t = e.currentTarget.getBoundingClientRect();
    const r = rootRef.current?.getBoundingClientRect();
    if (!r) return;
    setPanel((p) => (p ? null : { top: t.bottom - r.top + 8, left: Math.max(8, Math.min(t.left - r.left, r.width - 368)) }));
  };
  const reviewButton = (
    <button type="button" className="nx-theme nx-review" onClick={toggleNotes} aria-pressed={notesVisible} aria-haspopup="dialog" aria-expanded={Boolean(panel)} aria-label="Revisar: ver el feedback guardado" title="Feedback guardado (clic derecho en la página para agregar)">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v3M12 18v3M3 12h3M18 12h3" /><circle cx="12" cy="12" r="4" /></svg>
    </button>
  );

  const idx = PAGES.findIndex((p) => p.id === pageId);
  const rowY = (i: number) => i * ROW_H;
  const listH = rowY(PAGES.length - 1) + ROW_H + 12;

  const themeButton = (
    <button type="button" className="nx-theme" onClick={toggleTheme} aria-label={theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"} title={theme === "dark" ? "Modo claro" : "Modo oscuro"}>
      {theme === "dark" ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" /></svg>
      )}
    </button>
  );

  return (
    <div ref={rootRef} className={`nx-root${compact ? " nx-is-compact" : ""}${eclipsing ? " nx-eclipsing" : ""}`} style={style} data-page={current.id} data-inherit={pageBg ? "" : undefined}>
      <MorphShell fit="viewport" theme={toShell(theme)} layout="auto" layouts={{ desktop: SPEC, tablet: SPEC, phone: SPEC }} pockets={{ footer: false }} headerPosition="top-left" topbar rim={1} rimOpacity={0.4} motion={560} href="/" label="OBLIVION · Pitch de Marketing United">
        <div slot="topbar" className="nx-topbar">
          <span className="nx-pill">
            <Breadcrumbs items={[{ label: "Marketing United", href: "/" }, { label: "Pitch" }]} />
          </span>
          {themeButton}
          {reviewButton}
          {author ? (
            <button type="button" className="nx-pill nx-filter" onClick={() => setOnlyMine((v) => !v)} aria-pressed={onlyMine} title={onlyMine ? `Solo las notas de ${author}. Clic para ver todas` : "Todas las notas. Clic para ver solo las tuyas"}>
              {onlyMine ? "Solo mías" : "Todas"}
            </button>
          ) : null}
          {noteCount.total ? (
            <span className="nx-pill nx-tool" aria-live="polite">
              {noteCount.here} {noteCount.here === 1 ? "nota" : "notas"}
              {noteCount.total > noteCount.here ? ` · ${noteCount.total - noteCount.here} en otras vistas` : ""}
              {notesVisible ? "" : " · ocultas"}
            </span>
          ) : null}
        </div>
        {!compact ? (
          <main className="nx-stage nx-wide" aria-label="Pitch de Marketing United">
            <Tabs
              items={PAGES.map((p) => ({ id: p.id, label: p.label, content: <div className="nx-page">{frame(p, p.id === pageId)}</div> }))}
              value={pageId}
              onValueChange={(id: string | null) => id && select(id)}
              fill
              align="end"
              height={BAND - 4}
              radius={0}
              rim={0}
              ariaLabel="Páginas"
            />
          </main>
        ) : (
          <main
            className={`nx-stage nx-narrow${open ? " is-open" : ""}`}
            aria-label="Pitch de Marketing United"
            onClickCapture={(e) => {
              if ((e.target as HTMLElement).closest(".ob-tabs__rail [role='tab']")) setOpen((o) => !o);
            }}
          >
            <Tabs
              items={[{ id: "cur", label: current.short ?? current.label, content: null }]}
              value="cur"
              fill
              align="end"
              height={BAND - 4}
              radius={0}
              rim={0}
              ariaLabel="Página actual: abre la lista de páginas"
            >
              <div className="nx-page" data-tab="cur">
                <div className={`nx-compact${open ? " is-open" : ""}`}>
                  <div className="nx-vtabs" style={{ height: open ? listH : 0 }} aria-hidden={!open}>
                    <div className="nx-vlist" role="tablist" aria-orientation="vertical" aria-label="Páginas">
                      <span className="nx-vind" style={{ height: ROW_H, transform: `translateY(${rowY(Math.max(0, idx))}px)` }} />
                      {PAGES.map((p, i) => (
                        <button
                            key={p.id}
                            type="button"
                            className="nx-vtab"
                            role="tab"
                            id={`nx-t-${p.id}`}
                            aria-selected={p.id === pageId}
                            aria-controls="nx-view"
                            tabIndex={open && p.id === pageId ? 0 : -1}
                            style={{ height: ROW_H, ["--i" as string]: i } as React.CSSProperties}
                            onClick={() => { select(p.id); setOpen(false); }}
                          >
                            {p.label}
                            <span className="nx-vtab-path">{p.path}</span>
                          </button>
                      ))}
                    </div>
                  </div>
                  <div id="nx-view" className="nx-view" role="tabpanel" aria-labelledby={`nx-t-${pageId}`} onClick={() => open && setOpen(false)}>
                    {frame(current, true)}
                  </div>
                </div>
              </div>
            </Tabs>
          </main>
        )}
      </MorphShell>
      {/* The notes panel's place, under "Revisar". The review layer draws into it; a backdrop closes it. */}
      {panel ? <div className="nx-menu-backdrop" onClick={() => setPanel(null)} /> : null}
      <div ref={setPanelEl} className="nx-notes-slot" hidden={!panel} style={panel ? { top: panel.top, left: panel.left } : undefined} />
    </div>
  );
}
