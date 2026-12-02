"use client";

import { ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import { ROAD, leg, stop, type Lane } from "@/lib/journey";
import { SHOWS, type Show } from "./catalog";

const LANES: Lane[] = SHOWS.map((s) => (s.side === "Cliente" ? 0 : 1));
const LANE_NAMES = [
  { who: "Cliente", short: "Cliente", what: "la marca que contrata" },
  { who: "Marketing United", short: "Equipo", what: "el equipo" },
];
const STEP_MS = 2600;
// The left column with the lane names (--lw, narrower on phones); the road takes the rest.
const LABEL_W = "var(--lw)";

const name = (show: Show) => show.screen.replace(/^\d+ · /, "");
const left = (i: number) => `calc(${LABEL_W} + (100% - ${LABEL_W}) * ${(i + 0.5) / SHOWS.length})`;

/**
 * The campaign on one road: the client's steps on the top lane, Marketing United's below, joined in order. A marker
 * walks the road step by step, crossing lanes where the work changes hands, and the step it is on is told below.
 * Pointing at the road pauses it; clicking a stop opens that step's stageshow.
 * With `at` and `onPick` it is tied to the carousel below instead: the marker stays on the carousel's step and a click
 * on a stop turns the carousel to it.
 */
export function JourneyRoad({
  onOpen,
  at: tiedAt,
  onPick,
}: {
  onOpen: (id: string, from: HTMLElement) => void;
  at?: number;
  onPick?: (i: number) => void;
}) {
  const [ownAt, setAt] = useState(0);
  const [paused, setPaused] = useState(false);
  const tied = tiedAt !== undefined;
  const at = tied ? tiedAt : ownAt;

  useEffect(() => {
    if (tied || paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setAt((i) => (i + 1) % SHOWS.length), STEP_MS);
    return () => clearInterval(id);
  }, [tied, paused]);

  const show = SHOWS[at];
  return (
    <section
      aria-label="Recorrido de una campaña"
      className="grid gap-5 rounded-2xl bg-surface p-5 md:p-7"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="grid gap-0.5">
        <h2 className="text-heading">Cómo funciona una campaña</h2>
        <p className="text-body text-ink-muted">
          {SHOWS.length} pasos, de la solicitud al pago final. Marca y equipo trabajan sobre la misma información, siempre actualizada.
        </p>
      </div>

      <div className="relative h-[200px] [--lw:76px] md:[--lw:168px]">
        {/* The two lanes, as bands across the whole road. */}
        {LANE_NAMES.map((lane, i) => (
          <div
            key={lane.who}
            className="absolute inset-x-0 flex h-14 -translate-y-1/2 md:h-16 items-center rounded-xl bg-surface-sunken px-3 md:px-4"
            style={{ top: ROAD.laneY[i] }}
          >
            <span className="grid leading-tight">
              <span className={`text-label font-semibold md:text-heading ${i === 0 ? "text-client" : ""}`}>
                <span className="md:hidden">{lane.short}</span>
                <span className="hidden md:inline">{lane.who}</span>
              </span>
              <span className="hidden text-label text-ink-muted md:block">{lane.what}</span>
            </span>
          </div>
        ))}

        <svg
          className="pointer-events-none absolute top-0 h-[200px]"
          style={{ left: LABEL_W, width: `calc(100% - ${LABEL_W})` }}
          viewBox={`0 0 ${ROAD.width} ${ROAD.height}`}
          preserveAspectRatio="none"
          aria-hidden
        >
          {LANES.slice(1).map((_, i) => (
            <g key={i}>
              <path d={leg(i, LANES)} className="fill-none stroke-line" strokeWidth={2} vectorEffect="non-scaling-stroke" />
              {/* The road travelled so far draws itself in, one leg per step. */}
              <path
                d={leg(i, LANES)}
                pathLength={1}
                className="fill-none stroke-ink"
                strokeWidth={2.5}
                strokeDasharray="1 1"
                strokeDashoffset={i < at ? 0 : 1}
                vectorEffect="non-scaling-stroke"
                // Hidden until drawn: stretched by the viewBox, Chrome leaves slivers of the dash pattern on an undrawn leg.
                style={{ opacity: i < at ? 1 : 0, transition: `stroke-dashoffset ${i < at ? 0.7 : 0.3}s ease, opacity ${i < at ? 0 : 0.3}s` }}
              />
            </g>
          ))}
        </svg>

        {SHOWS.map((s, i) => {
          const p = stop(i, SHOWS.length, LANES[i]);
          const done = i <= at;
          const client = LANES[i] === 0;
          return (
            <button
              key={s.id}
              type="button"
              aria-label={`${s.screen}, ${s.side}: ${onPick ? "ir a este paso" : "ver la animación"}`}
              aria-current={i === at ? "step" : undefined}
              onClick={(e) => {
                if (onPick) return onPick(i);
                setAt(i);
                onOpen(s.id, e.currentTarget);
              }}
              className="group absolute grid -translate-x-1/2 -translate-y-1/2 justify-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
              style={{ left: left(i), top: p.y }}
            >
              <span
                className={`grid size-6 place-items-center rounded-full text-caption md:size-9 md:text-heading font-semibold tabular-nums transition-[background-color,color,box-shadow,scale] duration-300 group-hover:scale-110 ${
                  done
                    ? client
                      ? "bg-client-tint text-client shadow-[inset_0_0_0_2px_var(--client)]"
                      : "bg-brand text-on-brand"
                    : "bg-surface text-ink-muted shadow-[inset_0_0_0_1px_var(--line)]"
                } ${i === at ? "scale-125" : ""}`}
              >
                {i + 1}
              </span>
              {/* Each step's name sits outside the road: above the client's lane, below the team's. */}
              <span
                className={`absolute hidden whitespace-nowrap text-heading text-ink md:block ${client ? "bottom-[calc(100%+8px)]" : "top-[calc(100%+8px)]"} ${
                  i === at ? "font-semibold" : ""
                } ${i === SHOWS.length - 1 ? "right-0" : ""}`}
              >
                {name(s)}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4" aria-live="polite">
        <div className="grid gap-0.5">
          <span className="text-label font-semibold md:text-heading">
            {show.screen}{" "}
            <span className={`font-normal ${show.side === "Cliente" ? "text-client" : "text-ink-muted"}`}>
              · {show.side === "Cliente" ? "lo hace la marca" : "lo hace Marketing United"}
            </span>
          </span>
          <span className="text-body text-ink-muted md:text-heading md:font-normal">{show.story}</span>
        </div>
        <button
          type="button"
          onClick={(e) => onOpen(show.id, e.currentTarget)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-label font-semibold text-on-brand transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          Ver la animación
          <ArrowUpRight className="size-4" strokeWidth={1.75} aria-hidden />
        </button>
      </div>
    </section>
  );
}
