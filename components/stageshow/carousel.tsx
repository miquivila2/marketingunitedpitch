"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "motion/react";
import { useRef, type ReactNode } from "react";
import { ringOffset, ringStep } from "@/lib/carousel";
import type { Show } from "./catalog";

const SLIDE = { type: "spring", bounce: 0.12, visualDuration: 0.5 } as const;
// How far a swipe has to travel to count as one.
const SWIPE_PX = 60;

const arrow =
  "grid size-10 place-items-center rounded-full border border-line bg-surface text-ink transition-colors hover:bg-surface-sunken focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

/**
 * The shows on a ring: the one in front at full size, its neighbors peeking at both sides, smaller, faded and blurred.
 * It wraps, so after the last show comes the first. Arrows, the arrow keys, a click on a neighbor or a swipe turn it.
 * `at` is controlled, so something else (the journey road) can turn it too.
 */
export function ShowCarousel({
  label,
  shows,
  at,
  onPick,
  header,
  renderShow,
}: {
  label: string;
  shows: Show[];
  at: number;
  onPick: (i: number) => void;
  header: (show: Show) => ReactNode;
  renderShow: (show: Show, front: boolean) => ReactNode;
}) {
  const n = shows.length;
  const go = (step: number) => onPick(ringStep(at, step, n));
  // A swipe that ends over the front show is not a click on it.
  const swiped = useRef(false);

  return (
    <section
      aria-roledescription="carrusel"
      aria-label={label}
      className="grid gap-5"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
    >
      <div className="mx-auto flex w-full max-w-[720px] flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <figure aria-live="polite">{header(shows[at])}</figure>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" className={arrow} aria-label="Paso anterior" onClick={() => go(-1)}>
            <ChevronLeft className="size-5" strokeWidth={1.75} aria-hidden />
          </button>
          <span className="w-10 text-center text-label text-ink-muted tabular-nums">
            {at + 1} / {n}
          </span>
          <button type="button" className={arrow} aria-label="Paso siguiente" onClick={() => go(1)}>
            <ChevronRight className="size-5" strokeWidth={1.75} aria-hidden />
          </button>
        </div>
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
    </section>
  );
}
