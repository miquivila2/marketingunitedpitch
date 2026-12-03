"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { ringOffset, ringStep } from "@/lib/carousel";
import type { Show } from "./catalog";

const SLIDE = { type: "spring", bounce: 0.12, visualDuration: 0.5 } as const;
// How far a swipe has to travel to count as one.
const SWIPE_PX = 60;
// How long each show stays in front when the carousel plays by itself.
export const AUTOPLAY_MS = 8000;

const round =
  "grid size-10 place-items-center rounded-full border border-line bg-surface text-ink transition-colors hover:bg-surface-sunken focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

/**
 * The shows on a ring: the one in front at full size, its neighbors peeking at both sides, smaller, faded and blurred.
 * It wraps, so after the last show comes the first. Arrows, the arrow keys, a click on a neighbor or a swipe turn it.
 * `at` is controlled, so something else (the journey road) can turn it too.
 * With `autoplay` it turns by itself, a bar under it filling over each step; pointing at it, `paused` or the pause
 * button hold it, and any turn starts the bar again.
 */
export function ShowCarousel({
  label,
  shows,
  at,
  onPick,
  header,
  renderShow,
  autoplay,
  paused,
}: {
  label: string;
  shows: Show[];
  at: number;
  onPick: (i: number) => void;
  header: (show: Show) => ReactNode;
  renderShow: (show: Show, front: boolean) => ReactNode;
  autoplay?: boolean;
  paused?: boolean;
}) {
  const n = shows.length;
  const go = (step: number) => onPick(ringStep(at, step, n));
  // A swipe that ends over the front show is not a click on it.
  const swiped = useRef(false);
  // With reduced motion it waits to be played: nothing moves on its own until someone presses play.
  const reduced = useSyncExternalStore(
    () => () => {},
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
  const [chosen, setChosen] = useState<boolean | null>(null);
  const playing = chosen ?? !reduced;
  const [hovered, setHovered] = useState(false);

  const running = playing && !hovered && !paused;

  return (
    <section
      aria-roledescription="carrusel"
      aria-label={label}
      className="grid gap-5"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
    >
      {/* Every header sits in the same cell, so the box is as tall as the longest one and nothing below it jumps. */}
      <div className="mx-auto grid w-full max-w-[720px]" aria-live="polite">
        {shows.map((show, i) => (
          <figure key={show.id} className={`col-start-1 row-start-1 ${i === at ? "" : "invisible"}`}>
            {header(show)}
          </figure>
        ))}
      </div>

      {/* Every show sits in the same grid cell, so the track is as tall as one; each is moved sideways from there. */}
      <motion.div
        className="grid overflow-hidden"
        style={{ touchAction: "pan-y" }}
        onPointerDown={() => (swiped.current = false)}
        onPanStart={() => (swiped.current = true)}
        onPanEnd={(_, info) => {
          if (Math.abs(info.offset.x) > SWIPE_PX) go(info.offset.x < 0 ? 1 : -1);
        }}
        onClickCapture={(e) => {
          if (swiped.current) e.stopPropagation();
        }}
      >
        {shows.map((show, i) => {
          const off = ringOffset(i, at, n);
          const front = off === 0;
          const near = Math.abs(off) === 1;
          return (
            <motion.div
              key={show.id}
              className={`col-start-1 row-start-1 mx-auto w-[min(720px,76%)] md:w-[min(720px,62%)] ${near ? "cursor-pointer" : ""}`}
              initial={false}
              animate={{
                // A little less than a width apart: scaled down, each neighbor peeks past the edge with a gap to the front one.
                x: `${off * 98}%`,
                scale: front ? 1 : 0.86,
                opacity: front ? 1 : near ? 0.4 : 0,
                filter: front ? "blur(0px)" : "blur(3px)",
              }}
              transition={SLIDE}
              aria-hidden={front ? undefined : true}
              onClick={near ? () => go(off) : undefined}
            >
              {/* The neighbors only show; a click on one turns the ring instead of reaching the show inside. */}
              <div inert={front ? undefined : true}>{renderShow(show, front)}</div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* The controls stay under the track, in the same place for every show. */}
      <div className="flex items-center justify-center gap-3">
        <button type="button" className={round} aria-label="Paso anterior" onClick={() => go(-1)}>
          <ChevronLeft className="size-5" strokeWidth={1.75} aria-hidden />
        </button>
        <div className="grid w-20 justify-items-center gap-1.5">
          <span className="text-label text-ink-muted tabular-nums">
            {at + 1} / {n}
          </span>
          {autoplay ? (
            <span className="h-0.5 w-full overflow-hidden rounded-full bg-line" aria-hidden>
              {/* Keyed on the step, so every turn starts it from empty; when it is full the carousel turns. */}
              <span
                key={at}
                className="block h-full origin-left bg-ink"
                style={{
                  animation: `carousel-fill ${AUTOPLAY_MS}ms linear forwards`,
                  animationPlayState: running ? "running" : "paused",
                }}
                onAnimationEnd={() => go(1)}
              />
            </span>
          ) : null}
        </div>
        <button type="button" className={round} aria-label="Paso siguiente" onClick={() => go(1)}>
          <ChevronRight className="size-5" strokeWidth={1.75} aria-hidden />
        </button>
        {autoplay ? (
          <button
            type="button"
            className={round}
            aria-label={playing ? "Pausar el recorrido" : "Reproducir el recorrido"}
            aria-pressed={!playing}
            onClick={() => setChosen(!playing)}
          >
            {playing ? <Pause className="size-4" strokeWidth={1.75} aria-hidden /> : <Play className="size-4" strokeWidth={1.75} aria-hidden />}
          </button>
        ) : null}
      </div>
    </section>
  );
}
