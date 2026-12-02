"use client";

import { ArrowRight, ArrowUpRight, Monitor, Smartphone } from "lucide-react";
import { useEffect, useState } from "react";
import type { Panel } from "./catalog";

const STEP_MS = 2600;

/**
 * A panel's intro, in the style of the journey road's card: what the panel is, who uses it and on what, and its tabs
 * (web) or screens (phone) as stops. A highlight walks the stops; pointing at the card pauses it. Clicking a stop opens
 * its stageshow. The web panel's stops sit in a tab bar like the product's own header; the phone's are a numbered
 * sequence, as its screens follow one another.
 * With `at` (the show in front of the panel's carousel) and `onPick` it is tied to the carousel instead: the stops of
 * that show are lit, and a click on a stop turns the carousel to its show.
 */
export function PanelIntro({
  panel,
  onOpen,
  at: tiedAt,
  onPick,
}: {
  panel: Panel;
  onOpen: (id: string, from: HTMLElement) => void;
  at?: number;
  onPick?: (i: number) => void;
}) {
  const [ownAt, setAt] = useState(0);
  const [paused, setPaused] = useState(false);
  const tied = tiedAt !== undefined;
  // A stop is lit when it is the one the walk is on or, tied, when its show is the one in front.
  const isOn = (i: number) => (tied ? panel.stops[i].show === panel.shows[tiedAt].id : i === ownAt);
  const pick = (i: number) => (onPick ? onPick(panel.shows.findIndex((s) => s.id === panel.stops[i].show)) : setAt(i));
  const web = panel.device === "web";
  const DeviceIcon = web ? Monitor : Smartphone;

  useEffect(() => {
    if (tied || paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setAt((i) => (i + 1) % panel.stops.length), STEP_MS);
    return () => clearInterval(id);
  }, [tied, paused, panel.stops.length]);

  return (
    <section
      aria-labelledby={`panel-${panel.id}`}
      className="grid gap-5 rounded-2xl bg-surface p-5 md:gap-6 md:p-7"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="flex items-start gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface-sunken md:size-14">
          <DeviceIcon className="size-5 md:size-7" strokeWidth={1.5} aria-hidden />
        </span>
        <div className="grid gap-1.5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <h2 id={`panel-${panel.id}`} className="text-title md:text-display">
              {panel.name}
            </h2>
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-label font-semibold ${
                web ? "bg-brand text-on-brand" : "text-ink shadow-[inset_0_0_0_1.5px_var(--ink)]"
              }`}
            >
              {panel.where}
            </span>
          </div>
          <p className="text-body text-ink-muted md:text-heading md:font-normal">{panel.who}</p>
        </div>
      </div>

      <div className="grid gap-2.5">
        <span className="text-caption font-semibold tracking-wider text-ink-muted uppercase">{panel.stopsAre}</span>
        {web ? (
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-surface-sunken p-1.5 md:grid-cols-4">
            {panel.stops.map((stop, i) => (
              <Stop key={stop.name} stop={stop} on={isOn(i)} onOpen={tied ? undefined : onOpen} onPick={() => pick(i)} />
            ))}
          </div>
        ) : (
          <div className="grid gap-2 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-stretch">
            {panel.stops.map((stop, i) => (
              <div key={stop.name} className="contents">
                {i > 0 ? (
                  <ArrowRight className="mx-auto size-5 rotate-90 self-center text-ink-muted md:rotate-0" strokeWidth={1.75} aria-hidden />
                ) : null}
                <Stop stop={stop} number={i + 1} on={isOn(i)} onOpen={tied ? undefined : onOpen} onPick={() => pick(i)} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Stop({
  stop,
  number,
  on,
  onOpen,
  onPick,
}: {
  stop: Panel["stops"][number];
  number?: number;
  on: boolean;
  /** Without it, a click only picks the stop (tied to a carousel, which shows it). */
  onOpen?: (id: string, from: HTMLElement) => void;
  onPick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={`${stop.name}: ${onOpen ? "ver la animación" : "ir a esta pantalla"}`}
      aria-current={on ? "step" : undefined}
      onClick={(e) => {
        onPick();
        onOpen?.(stop.show, e.currentTarget);
      }}
      className={`group grid content-start gap-1.5 rounded-xl p-3 text-left transition-[background-color,box-shadow] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:p-4 ${
        number ? "shadow-[inset_0_0_0_1px_var(--line)]" : ""
      } ${on ? (number ? "bg-surface-sunken shadow-none" : "bg-surface shadow-sm") : "hover:bg-surface/60"}`}
    >
      <span className="flex items-center gap-2.5">
        {number ? (
          <span
            className={`grid size-7 shrink-0 place-items-center rounded-full text-label font-semibold tabular-nums transition-colors duration-300 ${
              on ? "bg-brand text-on-brand" : "bg-surface text-ink-muted shadow-[inset_0_0_0_1px_var(--line)]"
            }`}
          >
            {number}
          </span>
        ) : null}
        <span className="text-heading font-semibold">{stop.name}</span>
      </span>
      <span className="text-body text-ink-muted">{stop.line}</span>
      <span className="mt-1 inline-flex items-center gap-1 text-label font-semibold text-ink">
        {onOpen ? "Ver la animación" : "Ver en el carrusel"}
        <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={1.75} aria-hidden />
      </span>
    </button>
  );
}
